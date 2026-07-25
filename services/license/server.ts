import Fastify, { FastifyInstance } from 'fastify';

const server: FastifyInstance = Fastify({
  logger: true
});

server.get('/health', async (request, reply) => {
  return { status: 'ok', service: 'license' };
});

export const start = async () => {
  try {
    await server.listen({ port: 3002, host: '0.0.0.0' });
    console.log(`License service running on port 3002`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

if (require.main === module) {
  start();
}
