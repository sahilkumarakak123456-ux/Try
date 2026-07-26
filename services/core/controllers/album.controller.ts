import { FastifyReply, FastifyRequest } from 'fastify';
import { AlbumRepository } from '../repositories/album.repository';

const albumRepo = new AlbumRepository();

export class AlbumController {
  async create(request: FastifyRequest, reply: FastifyReply) {
    const { name, projectId } = request.body as any;
    const album = await albumRepo.create({
      name,
      project: { connect: { id: projectId } }
    });
    return reply.status(201).send(album);
  }

  async list(request: FastifyRequest, reply: FastifyReply) {
    const { projectId } = request.query as any;
    const albums = await albumRepo.findByProjectId(projectId);
    return reply.send(albums);
  }

  async get(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as any;
    const album = await albumRepo.findById(id);
    if (!album) return reply.status(404).send({ error: 'Album not found' });
    return reply.send(album);
  }

  async update(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as any;
    const data = request.body as any;
    const album = await albumRepo.update(id, data);
    return reply.send(album);
  }

  async delete(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as any;
    await albumRepo.delete(id);
    return reply.send({ message: 'Album deleted' });
  }
}
