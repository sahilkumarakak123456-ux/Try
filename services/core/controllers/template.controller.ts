import { FastifyReply, FastifyRequest } from 'fastify';
import { TemplateRepository } from '../repositories/template.repository';
import { PsdService } from '../services/psd.service';

const templateRepo = new TemplateRepository();
const psdService = new PsdService();

export class TemplateController {
  async importPsd(request: FastifyRequest, reply: FastifyReply) {
    const { filePaths } = request.body as { filePaths: string[] };
    if (!filePaths || filePaths.length === 0) return reply.status(400).send({ error: 'No files provided' });

    const results = [];
    for (const file of filePaths) {
      try {
        const template = await psdService.importTemplate(file, '');
        results.push({ status: 'success', template });
      } catch (e: any) {
        results.push({ status: 'error', file, error: e.message });
      }
    }
    
    return reply.status(201).send({ results });
  }

  async list(request: FastifyRequest, reply: FastifyReply) {
    const templates = await templateRepo.findTemplates();
    return reply.send(templates);
  }

  async get(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as any;
    const template = await templateRepo.findById(id);
    if (!template) return reply.status(404).send({ error: 'Not found' });
    return reply.send(template);
  }
}
