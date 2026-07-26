import { prisma } from '@oneclick/database';
import { Prisma } from '@prisma/client';

export class OTPRepository {
  async create(data: Prisma.OTPCreateInput) {
    return prisma.oTP.create({ data });
  }

  async findValidOTP(userId: string, code: string) {
    return prisma.oTP.findFirst({
      where: {
        userId,
        code,
        status: 'ACTIVE',
        expiresAt: { gt: new Date() }
      }
    });
  }

  async markAsUsed(id: string) {
    return prisma.oTP.update({
      where: { id },
      data: { status: 'USED' }
    });
  }
}
