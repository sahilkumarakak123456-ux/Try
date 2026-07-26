import { FastifyReply, FastifyRequest } from 'fastify';
import { PhotoService } from '../services/photo.service';
import { PhotoRepository } from '../repositories/photo.repository';

const photoService = new PhotoService();
const photoRepo = new PhotoRepository();

export class PhotoController {
  async importFiles(request: FastifyRequest, reply: FastifyReply) {
    const { filePaths, albumId } = request.body as { filePaths: string[], albumId: string };
    
    if (!filePaths || !albumId) {
      return reply.status(400).send({ error: 'filePaths and albumId required' });
    }

    // Process in background asynchronously or wait? Let's await for simplicity in first iteration, 
    // but in real world we might fire and forget or use a queue.
    const results = [];
    for (const filePath of filePaths) {
      try {
        const result = await photoService.importPhoto(filePath, albumId);
        results.push(result);
      } catch (err: any) {
        results.push({ status: 'error', filePath, error: err.message });
      }
    }

    return reply.send({ results });
  }

  async list(request: FastifyRequest, reply: FastifyReply) {
    const { albumId } = request.query as { albumId: string };
    const photos = await photoRepo.findByAlbumId(albumId);
    return reply.send(photos);
  }

  async updateAdjustments(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const { adjustments } = request.body as { adjustments: string };
    
    // Validate that it's valid JSON
    try {
      JSON.parse(adjustments);
    } catch {
      return reply.status(400).send({ error: 'adjustments must be valid JSON' });
    }

    const updated = await photoRepo.update(id, { adjustments });
    return reply.send(updated);
  }
}
