import { prisma } from '@oneclick/database';
import { Prisma } from '@prisma/client';

export class AlbumRepository {
  async create(data: Prisma.AlbumCreateInput) {
    return prisma.album.create({ data });
  }

  async findByProjectId(projectId: string) {
    return prisma.album.findMany({ where: { projectId, status: { not: 'DELETED' } } });
  }

  async findById(id: string) {
    return prisma.album.findUnique({ where: { id }, include: { photos: true } });
  }

  async update(id: string, data: Prisma.AlbumUpdateInput) {
    return prisma.album.update({ where: { id }, data });
  }

  async delete(id: string) {
    return prisma.album.update({ where: { id }, data: { status: 'DELETED' } });
  }
}
