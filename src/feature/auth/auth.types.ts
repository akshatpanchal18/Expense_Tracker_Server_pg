import z from "zod";
import { getStartSchema, otpSchema } from "./auth.schema";

export type GetStartInput = z.infer<typeof getStartSchema>;

export type OtpInput = z.infer<typeof otpSchema>;
