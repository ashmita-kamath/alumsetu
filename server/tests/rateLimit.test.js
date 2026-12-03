import { test, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";
import { signToken } from "../src/utils/jwt.js";
import { clientIp } from "../src/middleware/rateLimit.js";
import { createUser, cleanup } from "./helpers/testData.js";

process.env.JWT_SECRET ||= "test-only-secret-at-least-16-chars";
delete process.env.RATE_LIMIT;
after(cleanup);

// Each test uses its own address, so their counts do not mix.
const from = (req, ip) => req.set("X-Forwarded-For", ip);
const login = (ip, email) =>
  from(request(app).post("/api/auth/login"), ip).send({ email, password: "wrong-password" });

test("a loop of requests gets 429; other visitors, logged-in users and /health still work", async () => {
  const ip = "203.0.113.1";
  for (let i = 0; i < 300; i++) {
    const res = await from(request(app).get("/api/auth/me"), ip);
    assert.equal(res.status, 401);
  }
  const blocked = await from(request(app).get("/api/auth/me"), ip).set("Origin", "http://localhost:5173");
  assert.equal(blocked.status, 429);
  assert.equal(blocked.body.error.code, "TOO_MANY_REQUESTS");
  assert.ok(Number(blocked.headers["retry-after"]) > 0);
  assert.ok(blocked.headers["access-control-allow-origin"], "the website can read the message");

  assert.equal((await from(request(app).get("/api/auth/me"), "203.0.113.2")).status, 401);
  assert.notEqual((await from(request(app).get("/api/health"), ip)).status, 429);

  const user = await createUser({ role: "student" });
  const sameWifi = await from(request(app).get("/api/auth/me"), ip).set("Authorization", `Bearer ${signToken(user)}`);
  assert.equal(sameWifi.status, 200);
  const fakeToken = await from(request(app).get("/api/auth/me"), ip).set("Authorization", "Bearer made.up.token");
  assert.equal(fakeToken.status, 429, "a made-up token does not avoid the IP limit");
});

test("10 wrong passwords block that account from that IP only", async () => {
  const ip = "203.0.113.3";
  for (let i = 0; i < 10; i++) assert.equal((await login(ip, "target@test.alumsetu.dev")).status, 401);
  assert.equal((await login(ip, "TARGET@test.alumsetu.dev")).status, 429, "capital letters do not avoid it");
  assert.equal((await login(ip, "other@test.alumsetu.dev")).status, 401);
  assert.equal((await login("203.0.113.4", "target@test.alumsetu.dev")).status, 401);
});

test("30 logins per minute from one IP, whatever the email", async () => {
  const ip = "203.0.113.5";
  for (let i = 0; i < 30; i++) assert.equal((await login(ip, `guess${i}@test.alumsetu.dev`)).status, 401);
  assert.equal((await login(ip, "guess30@test.alumsetu.dev")).status, 429);
});

test("20 sign-ups per 10 minutes from one IP", async () => {
  const user = await createUser({ role: "student" });
  // An email that is already taken: counted as a sign-up, but creates no rows.
  const signUp = () =>
    from(request(app).post("/api/auth/register"), "203.0.113.6")
      .send({ email: user.email, password: "long-enough-pass", full_name: "Asha Rao", role: "student" });
  for (let i = 0; i < 20; i++) assert.equal((await signUp()).status, 409);
  assert.equal((await signUp()).status, 429);
});

test("CF-Connecting-IP is only trusted on Render", () => {
  const req = { ip: "203.0.113.7", get: () => "198.51.100.9" };
  const saved = process.env.RENDER;
  try {
    delete process.env.RENDER;
    assert.equal(clientIp(req), "203.0.113.7");
    process.env.RENDER = "true";
    assert.equal(clientIp(req), "198.51.100.9");
  } finally {
    if (saved === undefined) delete process.env.RENDER;
    else process.env.RENDER = saved;
  }
});

test("RATE_LIMIT=off switches the limits off", async () => {
  process.env.RATE_LIMIT = "off";
  try {
    for (let i = 0; i < 12; i++) assert.equal((await login("203.0.113.8", "off@test.alumsetu.dev")).status, 401);
  } finally {
    delete process.env.RATE_LIMIT;
  }
});
