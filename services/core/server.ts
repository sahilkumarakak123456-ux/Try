import Fastify, { FastifyInstance } from 'fastify';
import jwt from '@fastify/jwt';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import path from 'path';
import { coreRoutes } from './routes/core.routes';

const server: FastifyInstance = Fastify({
  logger: true
});

server.register(cors, {
  origin: '*'
});

server.register(jwt, {
  secret: process.env.JWT_SECRET || 'supersecret'
});

server.register(coreRoutes, { prefix: '/api/core' });

server.register(fastifyStatic, {
  root: path.join(__dirname, '../../../thumbnails'),
  prefix: '/thumbnails/',
});

server.get('/health', async (request, reply) => {
  return { status: 'ok', service: 'core' };
});

export const start = async () => {
  try {
    await server.listen({ port: 3003, host: '0.0.0.0' });
    console.log(`Core service running on port 3003`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

if (require.main === module) {
  start();
}
