import { Router } from "express";
import { asyncHandler } from "../utils/http.js";
import validate from "../middleware/validate.js";
import { registerLimiter, loginLimiter, failedLoginLimiter } from "../middleware/rateLimit.js";
import { requireAuth } from "../middleware/currentUser.js";
import { registerSchema, loginSchema } from "../validators/authSchemas.js";
import { register, login, me } from "../controllers/authController.js";

const router = Router();

router.post("/register", validate({ body: registerSchema }), registerLimiter, asyncHandler(register));
router.post("/login", validate({ body: loginSchema }), loginLimiter, failedLoginLimiter, asyncHandler(login));
router.get("/me", requireAuth, asyncHandler(me));

export default router;
