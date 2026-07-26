import { prisma } from '@oneclick/database';
import { Prisma } from '@prisma/client';

export class ExportRepository {
  async create(data: Prisma.ExportCreateInput) {
    return prisma.export.create({ data });
  }

  async findByUser(userId: string) {
    return prisma.export.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
  }

  async updateStatus(id: string, status: string, url?: string) {
    const dataToUpdate: any = { status };
    if (url !== undefined) {
      dataToUpdate.url = url;
    }
    return prisma.export.update({
      where: { id },
      data: dataToUpdate
    });
  }
}
