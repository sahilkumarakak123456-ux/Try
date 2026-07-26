import { prisma } from '@oneclick/database';
import { Prisma } from '@prisma/client';

export class ProjectRepository {
  async create(data: Prisma.ProjectCreateInput) {
    return prisma.project.create({ data });
  }

  async findMany(userId: string) {
    return prisma.project.findMany({
      where: { userId, status: { not: 'DELETED' } },
      orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }]
    });
  }

  async findById(id: string) {
    return prisma.project.findUnique({ where: { id }, include: { albums: true } });
  }

  async update(id: string, data: Prisma.ProjectUpdateInput) {
    return prisma.project.update({ where: { id }, data });
  }

  async delete(id: string) {
    return prisma.project.update({ where: { id }, data: { status: 'DELETED' } });
  }
}
