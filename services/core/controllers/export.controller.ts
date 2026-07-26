import { FastifyReply, FastifyRequest } from 'fastify';
import { ExportRepository } from '../repositories/export.repository';
import { ExportService } from '../services/export.service';

const exportRepo = new ExportRepository();
const exportService = new ExportService();

export class ExportController {
  async initiate(request: FastifyRequest, reply: FastifyReply) {
    const userId = (request as any).user?.id || 'mock-user-id'; // using mock if no auth middleware active during test
    const data = request.body as any;
    
    if (!data.format || !data.outputPath) {
      return reply.status(400).send({ error: 'Missing format or outputPath' });
    }

    try {
      const exp = await exportService.initializeExport(userId, data);
      return reply.status(201).send(exp);
    } catch (e: any) {
      return reply.status(500).send({ error: e.message });
    }
  }

  async update(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as any;
    const { status, url } = request.body as any;
    
    try {
      if (status === 'SUCCESS') {
        await exportService.completeExport(id, url);
      } else if (status === 'FAILED') {
        await exportService.failExport(id);
      }
      return reply.send({ success: true });
    } catch (e: any) {
      return reply.status(500).send({ error: e.message });
    }
  }

  async history(request: FastifyRequest, reply: FastifyReply) {
    const userId = (request as any).user?.id || 'mock-user-id';
    const exports = await exportRepo.findByUser(userId);
    return reply.send(exports);
  }
}
