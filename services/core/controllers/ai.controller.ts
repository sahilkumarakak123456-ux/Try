import { FastifyReply, FastifyRequest } from 'fastify';
import { AiService } from '../services/ai.service';
import { prisma } from '@oneclick/database';
import fetch from 'node-fetch';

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
    const { albumId, photoIds } = request.body as { albumId: string, photoIds?: string[] };
    
    // Fetch photos
    const whereClause: any = { albumId, status: 'ACTIVE', isDuplicate: false };
    if (photoIds && photoIds.length > 0) {
      whereClause.id = { in: photoIds };
    }
    
    const photos = await prisma.photo.findMany({
      where: whereClause,
      include: { metadata: true }
    });

    if (photos.length === 0) {
      return reply.status(400).send({ error: 'No photos to generate layout' });
    }

    // Fetch all active templates for matching
    const templates = await prisma.template.findMany({
      where: { status: 'ACTIVE' },
      include: { pages: { include: { layers: true } } }
    });

    // Structure request for AI engine
    const aiPayload = {
      photos: photos.map(p => ({
        id: p.id,
        url: p.url,
        score: p.score,
        width: p.metadata?.width || 1,
        height: p.metadata?.height || 1,
        faceCount: p.metadata?.faceCount || 0
      })),
      templates: templates.map(t => ({
        id: t.id,
        pages: t.pages.map(pg => ({
          id: pg.id,
          width: pg.width,
          height: pg.height,
          layers: pg.layers.map(l => ({
            id: l.id,
            type: l.type,
            isPlaceholder: l.isPlaceholder,
            width: l.width,
            height: l.height
          }))
        }))
      }))
    };

    // Call Python AI Service for layout recommendation
    let bestTemplateId = null;
    let mapping = [];
    try {
      const response = await fetch('http://localhost:8000/ai/smart-layout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aiPayload)
      });
      const data = await response.json();
      bestTemplateId = data.templateId;
      mapping = data.mapping;
    } catch (e: any) {
      console.error('AI Layout Service Error:', e);
      return reply.status(500).send({ error: 'AI Layout Generation failed' });
    }

    if (!bestTemplateId) {
       return reply.status(400).send({ error: 'No suitable template found' });
    }

    const template = templates.find(t => t.id === bestTemplateId)!;
    
    const generatedPages = [];
    for (const tPage of template.pages) {
      const newPage = await prisma.albumPage.create({
        data: {
          albumId,
          pageNumber: tPage.pageNumber,
          width: tPage.width,
          height: tPage.height,
          templateId: template.id
        }
      });

      const elementsData = [];
      for (const tLayer of tPage.layers) {
        let properties = tLayer.properties;
        let type = tLayer.type;

        // Check mapping if it's a placeholder
        const mappedPhoto = mapping.find((m: any) => m.layerId === tLayer.id);
        
        if (mappedPhoto) {
           properties = JSON.stringify({ src: `http://localhost:3003${mappedPhoto.photoUrl}` });
           type = 'image';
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

    return reply.send({ message: 'Auto layout generated', templateId: bestTemplateId, pages: generatedPages });
  }
}
