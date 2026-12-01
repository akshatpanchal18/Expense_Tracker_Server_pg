import { prisma } from "../config/prisma";
import { Prisma } from "../generated/prisma/client";

class EmailOtpRepository {
  static findByEmail(email: string, select?: Prisma.EmailOtpSelect) {
    return prisma.emailOtp.findUnique({
      where: { email },
      select,
    });
  }

  static create(data: Prisma.EmailOtpCreateInput, select?: Prisma.EmailOtpSelect) {
    return prisma.emailOtp.create({
      data,
      select,
    });
  }

  static upsert(email: string, create: Prisma.EmailOtpCreateInput, update: Prisma.EmailOtpUpdateInput, select?: Prisma.EmailOtpSelect) {
    return prisma.emailOtp.upsert({
      where: { email },
      create: {
        ...create,
        email,
      },
      update,
      select,
    });
  }

  static updateByEmail(email: string, data: Prisma.EmailOtpUpdateInput, select?: Prisma.EmailOtpSelect) {
    return prisma.emailOtp.update({
      where: { email },
      data,
      select,
    });
  }

  static incrementAttempts(email: string) {
    return prisma.emailOtp.update({
      where: { email },
      data: {
        attempts: { increment: 1 },
      },
    });
  }

  static consume(email: string, otpHash: string) {
    return prisma.emailOtp.updateMany({
      where: {
        email,
        otp_hash: otpHash,
        consumedAt: null,
        expiresAt: { gt: new Date() },
        attempts: { lt: 5 },
      },
      data: {
        consumedAt: new Date(),
      },
    });
  }

  static deleteByEmail(email: string) {
    return prisma.emailOtp.deleteMany({
      where: { email },
    });
  }

  static deleteByEmailAndHash(email: string, otpHash: string) {
    return prisma.emailOtp.deleteMany({
      where: {
        email,
        otp_hash: otpHash,
      },
    });
  }

  static existsByEmail(email: string) {
    return prisma.emailOtp.count({
      where: { email },
      take: 1,
    });
  }
}

export default EmailOtpRepository;
