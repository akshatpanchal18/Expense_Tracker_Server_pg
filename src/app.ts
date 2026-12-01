import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.set("trust proxy", 1);

import authRoutes from "./feature/auth/auth.routes";
import { errorMiddleware } from "./middleware/error";
import checkHealth from "./util/check-health";
app.get("/awake", (_req, res) => {
  res.json({
    success: true,
    message: "Backend is running",
  });
});
app.get("/health", checkHealth);
app.use("/v1/api/auth", authRoutes);
app.use(errorMiddleware);
export default app;
