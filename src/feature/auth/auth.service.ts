import logger from "../../config/pino";
import { Session } from "../../generated/prisma/client";
import { ApiError } from "../../helper/apiError";
import { randomInt, createHmac, timingSafeEqual } from "node:crypto";
import EmailOtpRepository from "../../repository/email-otp";
import SessionRepository from "../../repository/session";
import UserRepository from "../../repository/user";
import EncryptionService from "../../services/encryption";
import EmailService from "../../services/mail";
import PasswordService from "../../services/password";
import { otpVerificationTemplate } from "../../template/otp-template";
import { GetStartInput, OtpInput } from "./auth.types";

class UserServices {
  static async getStart(data: GetStartInput) {
    const email = data.email.trim().toLowerCase();

    const otp = randomInt(100000, 1000000).toString();

    const otpHash = EncryptionService.generateSecret();

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await EmailOtpRepository.upsert(
      email,
      {
        email,
        otp_hash: otpHash,
        expiresAt,
      },
      {
        otp_hash: otpHash,
        expiresAt,
        attempts: 0,
        consumedAt: null,
      },
    );

    try {
      await EmailService.sendEmail({
        to: email,
        subject: "Verify your email address",
        text: `Your verification code is ${otp}. It expires in 5 minutes.`,
        html: otpVerificationTemplate({
          otp,
          expiresInMinutes: 5,
          appName: "Society Portal",
        }),
      });
    } catch (error) {
      await EmailOtpRepository.deleteByEmailAndHash(email, otpHash);
      throw ApiError.internal();
    }

    return;
  }
  static async verifyOtp(data: OtpInput) {
    const { email, otp } = data;

    // 1. Find OTP challenge
    const challenge = await EmailOtpRepository.findByEmail(email.trim().toLowerCase());

    if (!challenge || challenge.consumedAt) {
      throw ApiError.badRequest("Invalid or expired OTP");
    }

    // 2. Check expiry
    if (challenge.expiresAt <= new Date()) {
      throw ApiError.badRequest("OTP has expired");
    }

    // 3. Check maximum attempts
    if (challenge.attempts >= 5) {
      throw ApiError.badRequest("Maximum OTP attempts exceeded");
    }

    // 4. Generate submitted OTP hash
    const submittedHash = createHmac("sha256", process.env.OTP_SECRET!).update(otp).digest("hex");

    // 5. Compare OTP hashes
    const isValid = timingSafeEqual(Buffer.from(submittedHash, "hex"), Buffer.from(challenge.otp_hash, "hex"));

    if (!isValid) {
      await EmailOtpRepository.incrementAttempts(email);

      throw ApiError.badRequest("Invalid OTP");
    }

    // 6. Atomically consume OTP
    const consumed = await EmailOtpRepository.consume(email, submittedHash);

    if (consumed.count !== 1) {
      throw ApiError.badRequest("Invalid or expired OTP");
    }

    // 7. Find existing user
    let user = await UserRepository.findByEmail(email, {
      id: true,
      email: true,
      name: true,
      contact: true,
      isOnboardingComplete: true,
      is_deleted: true,
    });

    // 8. Create user if this is a new email
    if (!user) {
      user = await UserRepository.create(
        {
          email,
        },
        {
          id: true,
          email: true,
          name: true,
          contact: true,
          isOnboardingComplete: true,
          is_deleted: true,
        },
      );
    }

    // 9. Check deleted account
    if (user.is_deleted) {
      throw ApiError.forbidden("This account is no longer active");
    }

    // TODO: Generate access token.
    const token = EncryptionService.generateAccessToken(user.id);

    // TODO: Generate refresh token / session.
    const secret = await EncryptionService.generateSecret();
    const secret_hash = await PasswordService.hash(secret);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);
    const create_session = await SessionRepository.create({
      secret_hash,
      expiresAt,
      user: {
        connect: {
          id: user.id,
        },
      },
    });
    const cookie = EncryptionService.generateSessionCookie(create_session.id, secret);

    // 10. Return authenticated user
    return {
      token,
      cookie,
      isOnboardingComplete: user.isOnboardingComplete,
    };
  }
  static async logoutUser(session: Session) {
    const { id } = session;
    await SessionRepository.deleteById(id);
    return { deleted: true };
  }
  static async sessionRefresh(session: Session) {
    const user = await UserRepository.findById(session.user_id);

    if (!user) {
      return null; // signal only — controller decides what "null" means for the response
    }

    const token = await EncryptionService.generateAccessToken(user.id);

    return token;
  }
}
export default UserServices;
