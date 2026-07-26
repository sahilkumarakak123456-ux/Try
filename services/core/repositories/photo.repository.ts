import { prisma } from '@oneclick/database';
import { Prisma } from '@prisma/client';

export class PhotoRepository {
  async create(data: Prisma.PhotoCreateInput) {
    return prisma.photo.create({ data });
  }

  async findByAlbumId(albumId: string) {
    return prisma.photo.findMany({
      where: { albumId, status: { not: 'DELETED' } },
      include: { metadata: true }
    });
  }

  async findByHash(hash: string, albumId: string) {
    return prisma.photo.findFirst({
      where: { hash, albumId, status: { not: 'DELETED' } }
    });
  }

  async update(id: string, data: Prisma.PhotoUpdateInput) {
    return prisma.photo.update({ where: { id }, data });
  }
}
