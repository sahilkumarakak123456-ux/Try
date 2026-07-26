import { FastifyReply, FastifyRequest } from 'fastify';
import { CanvasRepository } from '../repositories/canvas.repository';

const canvasRepo = new CanvasRepository();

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
    const saved = await canvasRepo.saveElements(id, elements);
    return reply.send(saved);
  }
}
