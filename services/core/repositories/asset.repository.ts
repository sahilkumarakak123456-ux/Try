import { prisma } from '@oneclick/database';
import { Prisma } from '@prisma/client';

export class AssetRepository {
  async create(data: Prisma.AssetCreateInput) {
    return prisma.asset.create({ data });
  }

  async findByType(type: string) {
    return prisma.asset.findMany({
      where: { type, status: { not: 'DELETED' } },
      orderBy: { createdAt: 'desc' }
    });
  }

  async update(id: string, data: Prisma.AssetUpdateInput) {
    return prisma.asset.update({ where: { id }, data });
  }

  async delete(id: string) {
    return prisma.asset.update({ where: { id }, data: { status: 'DELETED' } });
  }
}
