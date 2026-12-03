// Rate limiting: how many requests one visitor may make in a given time.
// Over the limit the API answers 429 before touching the database or bcrypt, so a
// simple loop of requests (or of guessed passwords) cannot keep the server busy.
//
// Counts are kept in this server's memory. That is enough for one Render instance;
// with several instances they would need a shared store such as Redis.
// Emergency switch: set RATE_LIMIT=off and restart the server.

import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import { AppError } from "../utils/AppError.js";
import { verifyToken } from "../utils/jwt.js";

const MINUTE = 60 * 1000;

// Render puts Cloudflare in front of the API. Cloudflare overwrites CF-Connecting-IP
// with the real visitor's address, so it cannot be faked there. X-Forwarded-For can be.
// Anywhere else a visitor could send this header themselves, so it is ignored.
export function clientIp(req) {
  const ip = (process.env.RENDER && req.get("CF-Connecting-IP")) || req.ip || "unknown";
  return ipKeyGenerator(ip); // groups IPv6 addresses that belong to one network
}

// Logged-in users are counted one by one, so a whole college on the same Wi-Fi (one IP)
// does not share a single limit. The token's signature is checked, so it cannot be made up.
function userOrIp(req) {
  const [scheme, token] = (req.get("Authorization") || "").split(" ");
  if (scheme === "Bearer" && token) {
    try {
      return `user:${verifyToken(token).id}`;
    } catch {
      // Bad or expired token: count by IP
    }
  }
  return `ip:${clientIp(req)}`;
}

function createLimiter({ message, ...options }) {
  return rateLimit({
    standardHeaders: true, // RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset
    legacyHeaders: false,
    ...options,
    skip: (req) => process.env.RATE_LIMIT === "off" || Boolean(options.skip?.(req)),
    handler: (req, res, next) => next(new AppError(429, "TOO_MANY_REQUESTS", message)),
  });
}

// Every endpoint except the health check, which Render calls to see if the server is alive.
export const apiLimiter = createLimiter({
  windowMs: MINUTE,
  limit: 300,
  keyGenerator: userOrIp,
  skip: (req) => req.path === "/health",
  message: "Too many requests. Please wait a minute and try again",
});

// Each login costs a slow bcrypt check, so the total per IP is kept low.
export const loginLimiter = createLimiter({
  windowMs: MINUTE,
  limit: 30,
  keyGenerator: clientIp,
  message: "Too many login attempts. Please wait a minute and try again",
});

// Password guessing: wrong attempts on one account from one IP. Successful logins don't count.
// Must run after validate(), which makes the email lowercase.
export const failedLoginLimiter = createLimiter({
  windowMs: 5 * MINUTE,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${clientIp(req)}|${req.body.email}`,
  message: "Too many wrong attempts for this account. Please try again in 5 minutes",
});

// Stops a script from creating fake accounts in bulk.
export const registerLimiter = createLimiter({
  windowMs: 10 * MINUTE,
  limit: 20,
  keyGenerator: clientIp,
  message: "Too many sign-ups from this network. Please try again in 10 minutes",
});
