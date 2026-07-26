import { prisma } from '@oneclick/database';
import { Prisma } from '@prisma/client';

export class CanvasRepository {
  async createPage(data: Prisma.AlbumPageCreateInput) {
    return prisma.albumPage.create({ data });
  }

  async findPagesByAlbum(albumId: string) {
    return prisma.albumPage.findMany({
      where: { albumId, status: { not: 'DELETED' } },
      orderBy: { pageNumber: 'asc' },
      include: { elements: { where: { status: { not: 'DELETED' } } } }
    });
  }

  async updatePage(id: string, data: Prisma.AlbumPageUpdateInput) {
    return prisma.albumPage.update({ where: { id }, data });
  }

  async deletePage(id: string) {
    return prisma.albumPage.update({ where: { id }, data: { status: 'DELETED' } });
  }

  // Update elements in a batch for auto-save operations
  async saveElements(pageId: string, elements: any[]) {
    // Basic implementation: Delete existing and insert new for the page, or upsert.
    // Given the complexity of dragging/dropping layers, let's delete existing active and recreate to ensure perfect sync.
    // In a high-performance system, we should diff and use upsert/delete selectively.
    return prisma.$transaction(async (tx) => {
      await tx.albumPageElement.deleteMany({
        where: { albumPageId: pageId }
      });
      
      const created = [];
      for (const el of elements) {
        const result = await tx.albumPageElement.create({
          data: {
            id: el.id, // preserve ID from frontend
            type: el.type,
            x: el.x,
            y: el.y,
            width: el.width,
            height: el.height,
            rotation: el.rotation,
            opacity: el.opacity,
            zIndex: el.zIndex,
            locked: el.locked,
            hidden: el.hidden,
            properties: el.properties,
            albumPage: { connect: { id: pageId } }
          }
        });
        created.push(result);
      }
      return created;
    });
  }
}
