import { Router } from "express";
import UserController from "./auth.controller";
import { validate } from "../../middleware/zod";
import AuthMiddleware from "../../middleware/auth";
import { getStartSchema, otpSchema } from "./auth.schema";

const router = Router();

router.post("/get-start", validate(getStartSchema), UserController.getStart);
router.post("/verify-otp", validate(otpSchema), UserController.verifyOtp);
router.post("/logout", AuthMiddleware.validateAccessToken, UserController.logoutUser);
router.post("/session-validation", AuthMiddleware.validateSession, UserController.sessionRefresh);

export default router;
