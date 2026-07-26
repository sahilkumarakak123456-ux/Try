import { FastifyReply, FastifyRequest } from 'fastify';
import { AiService } from '../services/ai.service';
import { prisma } from '@oneclick/database';

const aiService = new AiService();

export class AiController {
  async triggerAnalysis(request: FastifyRequest, reply: FastifyReply) {
    const { albumId } = request.body as { albumId: string };
    
    // Fetch all photos in album
    const photos = await prisma.photo.findMany({
      where: { albumId, status: 'ACTIVE' }
    });

    // In a real env, use a worker queue. For now, sequential async
    let processed = 0;
    for (const photo of photos) {
      const res = await aiService.analyzePhoto(photo.id, photo.url);
      if (res) processed++;
    }

    const dupesFlagged = await aiService.flagDuplicates(albumId);

    return reply.send({ message: 'Analysis complete', processed, dupesFlagged });
  }

  async autoGenerateLayout(request: FastifyRequest, reply: FastifyReply) {
    const { albumId, templateId } = request.body as { albumId: string, templateId: string };
    
    // Simplistic Auto-design logic:
    // 1. Fetch top scored non-duplicate photos
    const bestPhotos = await prisma.photo.findMany({
      where: { albumId, status: 'ACTIVE', isDuplicate: false },
      orderBy: { score: 'desc' },
      take: 10
    });

    // 2. Fetch the requested template
    const template = await prisma.template.findUnique({
      where: { id: templateId },
      include: { pages: { include: { layers: true } } }
    });

    if (!template || bestPhotos.length === 0) {
      return reply.status(400).send({ error: 'Not enough photos or template missing' });
    }

    // 3. Map photos onto image placeholders
    const generatedPages = [];
    let photoIndex = 0;

    for (const tPage of template.pages) {
      const newPage = await prisma.albumPage.create({
        data: {
          albumId,
          pageNumber: tPage.pageNumber,
          width: tPage.width,
          height: tPage.height
        }
      });

      const elementsData = [];
      for (const tLayer of tPage.layers) {
        let properties = tLayer.properties;
        let type = tLayer.type;

        // If it's a placeholder, swap it with an actual photo
        if (tLayer.isPlaceholder || tLayer.type === 'image') {
          if (photoIndex < bestPhotos.length) {
            properties = JSON.stringify({ src: `http://localhost:3003${bestPhotos[photoIndex]?.url}` });
            type = 'image';
            photoIndex++;
          }
        }

        elementsData.push({
          albumPageId: newPage.id,
          type,
          x: tLayer.x,
          y: tLayer.y,
          width: tLayer.width,
          height: tLayer.height,
          rotation: tLayer.rotation,
          opacity: tLayer.opacity,
          zIndex: tLayer.zIndex,
          properties
        });
      }

      await prisma.albumPageElement.createMany({ data: elementsData });
      generatedPages.push(newPage);
    }

    return reply.send({ message: 'Auto layout generated', pages: generatedPages.length });
  }
}
