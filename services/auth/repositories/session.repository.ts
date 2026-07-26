import { prisma } from '@oneclick/database';
import { Prisma } from '@prisma/client';

export class SessionRepository {
  async create(data: Prisma.SessionCreateInput) {
    return prisma.session.create({ data });
  }

  async findByRefreshToken(refreshToken: string) {
    return prisma.session.findUnique({ where: { refreshToken } });
  }

  async revoke(id: string) {
    return prisma.session.update({
      where: { id },
      data: { status: 'REVOKED' }
    });
  }
}
