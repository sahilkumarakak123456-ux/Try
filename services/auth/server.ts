import Fastify, { FastifyInstance } from 'fastify';
import jwt from '@fastify/jwt';
import cors from '@fastify/cors';
import { authRoutes } from './routes/auth.routes';

const server: FastifyInstance = Fastify({
  logger: true
});

server.register(cors, {
  origin: '*'
});

server.register(jwt, {
  secret: process.env.JWT_SECRET || 'supersecret'
});

server.register(authRoutes, { prefix: '/api/auth' });

server.get('/health', async (request, reply) => {
  return { status: 'ok', service: 'auth' };
});

export const start = async () => {
  try {
    await server.listen({ port: 3001, host: '0.0.0.0' });
    console.log(`Auth service running on port 3001`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

// If run directly
if (require.main === module) {
  start();
}
