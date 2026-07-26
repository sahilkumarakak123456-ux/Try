import { FastifyInstance } from 'fastify';
import { AuthController } from '../controllers/auth.controller';

const authController = new AuthController();

export async function authRoutes(server: FastifyInstance) {
  server.post('/register', authController.register.bind(authController));
  server.post('/verify-otp', authController.verifyOTP.bind(authController));
  server.post('/login', authController.login.bind(authController));
  server.post('/refresh', authController.refresh.bind(authController));
  server.post('/logout', authController.logout.bind(authController));
}
