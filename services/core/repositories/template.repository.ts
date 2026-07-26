import { prisma } from '@oneclick/database';
import { Prisma } from '@prisma/client';

export class TemplateRepository {
  async createTemplate(data: Prisma.TemplateCreateInput) {
    return prisma.template.create({ data, include: { pages: true } });
  }

  async findTemplates() {
    return prisma.template.findMany({
      where: { status: { not: 'DELETED' } },
      orderBy: { createdAt: 'desc' },
      include: { pages: true }
    });
  }

  async findById(id: string) {
    return prisma.template.findUnique({
      where: { id },
      include: { pages: { include: { layers: true } } }
    });
  }
}
