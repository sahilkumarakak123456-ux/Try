import { FastifyReply, FastifyRequest } from 'fastify';
import { ProjectRepository } from '../repositories/project.repository';

const projectRepo = new ProjectRepository();

export class ProjectController {
  async create(request: FastifyRequest, reply: FastifyReply) {
    const { name, description } = request.body as any;
    const userId = (request.user as any).id;
    const project = await projectRepo.create({
      name,
      description,
      user: { connect: { id: userId } }
    });
    return reply.status(201).send(project);
  }

  async list(request: FastifyRequest, reply: FastifyReply) {
    const userId = (request.user as any).id;
    const projects = await projectRepo.findMany(userId);
    return reply.send(projects);
  }

  async get(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as any;
    const project = await projectRepo.findById(id);
    if (!project) return reply.status(404).send({ error: 'Project not found' });
    return reply.send(project);
  }

  async update(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as any;
    const data = request.body as any;
    const project = await projectRepo.update(id, data);
    return reply.send(project);
  }

  async delete(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as any;
    await projectRepo.delete(id);
    return reply.send({ message: 'Project deleted' });
  }
}
