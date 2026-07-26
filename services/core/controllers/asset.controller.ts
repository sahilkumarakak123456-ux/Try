import { FastifyReply, FastifyRequest } from 'fastify';
import { AssetRepository } from '../repositories/asset.repository';
import { AssetService } from '../services/asset.service';

const assetRepo = new AssetRepository();
const assetService = new AssetService();

export class AssetController {
  async importAssets(request: FastifyRequest, reply: FastifyReply) {
    const { filePaths, type } = request.body as { filePaths: string[], type: string };
    if (!filePaths || !type) return reply.status(400).send({ error: 'Missing parameters' });

    const results = [];
    for (const file of filePaths) {
      try {
        const asset = await assetService.importAsset(file, type);
        results.push({ status: 'success', asset });
      } catch (e: any) {
        results.push({ status: 'error', file, error: e.message });
      }
    }
    
    return reply.status(201).send({ results });
  }

  async list(request: FastifyRequest, reply: FastifyReply) {
    const { type } = request.query as { type: string };
    if (!type) return reply.status(400).send({ error: 'Type required' });
    
    const assets = await assetRepo.findByType(type);
    return reply.send(assets);
  }

  async delete(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as any;
    await assetRepo.delete(id);
    return reply.send({ message: 'Deleted successfully' });
  }
}
