import { Request, Response } from "express";
import asyncHandler from "../../helper/asyncHandler";
import UserServices from "./auth.service";
import { ApiResponse } from "../../helper/apiResponse";

class UserController {
  private static readonly cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? ("none" as const) : ("lax" as const),
    path: "/",
    maxAge: 30 * 24 * 60 * 60 * 1000, //30 days
  };
  static getStart = asyncHandler(async (req: Request, res: Response) => {
    const data = req.body;
    await UserServices.getStart(data);
    return res.status(200).json(new ApiResponse(200, "otp sent"));
  });
  static verifyOtp = asyncHandler(async (req: Request, res: Response) => {
    const data = req.body;
    const { token, isOnboardingComplete, cookie } = await UserServices.verifyOtp(data);
    return res
      .status(200)
      .cookie("ex_session", cookie, this.cookieOptions)
      .json(new ApiResponse(200, "user logged-in", { token, isOnboardingComplete }));
  });
  static logoutUser = asyncHandler(async (req: Request, res: Response) => {
    const session = req.session!;
    await UserServices.logoutUser(session);
    return res.status(200).clearCookie("ex_session", this.cookieOptions).json(new ApiResponse(200, "user logged-out"));
  });
  static sessionRefresh = asyncHandler(async (req: Request, res: Response) => {
    const session = req.session!;
    const token = await UserServices.sessionRefresh(session);
    return res.status(200).json(new ApiResponse(200, "session refreshed", token));
  });
}
export default UserController;
