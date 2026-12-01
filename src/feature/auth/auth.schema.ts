import { z } from "zod";

export const getStartSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
});
export const otpSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
  otp: z
    .string()
    .trim()
    .length(6, "OTP must be exactly 6 digits")
    .regex(/^\d{6}$/, "OTP must contain only digits"),
});
