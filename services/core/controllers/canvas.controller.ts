import { FastifyReply, FastifyRequest } from 'fastify';
import { CanvasRepository } from '../repositories/canvas.repository';
import { z } from 'zod';

const canvasRepo = new CanvasRepository();

const ElementSchema = z.object({
  id: z.string(),
  type: z.string(),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  rotation: z.number(),
  opacity: z.number(),
  zIndex: z.number(),
  locked: z.boolean(),
  hidden: z.boolean(),
  properties: z.any() // Could refine if needed
});

const ElementsArraySchema = z.array(ElementSchema);

export class CanvasController {
  async getPages(request: FastifyRequest, reply: FastifyReply) {
    const { albumId } = request.query as { albumId: string };
    const pages = await canvasRepo.findPagesByAlbum(albumId);
    return reply.send(pages);
  }

  async createPage(request: FastifyRequest, reply: FastifyReply) {
    const { albumId, pageNumber, width, height } = request.body as any;
    const page = await canvasRepo.createPage({
      pageNumber,
      width,
      height,
      album: { connect: { id: albumId } }
    });
    return reply.status(201).send(page);
  }

  async updatePage(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as any;
    const data = request.body as any;
    const page = await canvasRepo.updatePage(id, data);
    return reply.send(page);
  }

  async deletePage(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as any;
    await canvasRepo.deletePage(id);
    return reply.send({ message: 'Page deleted' });
  }

  async saveElements(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as any;
    const { elements } = request.body as any;
    
    try {
      const parsedElements = ElementsArraySchema.parse(elements);
      const saved = await canvasRepo.saveElements(id, parsedElements);
      return reply.send(saved);
    } catch (e: any) {
      return reply.status(400).send({ error: 'Validation failed', details: e.errors });
    }
  }
}
