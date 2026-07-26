import { FastifyReply, FastifyRequest } from 'fastify';
import { UserRepository } from '../repositories/user.repository';
import { OTPRepository } from '../repositories/otp.repository';
import { SessionRepository } from '../repositories/session.repository';
import { PasswordService } from '../services/password.service';
import { EmailService } from '../services/email.service';
import { TokenService } from '../services/token.service';

const userRepo = new UserRepository();
const otpRepo = new OTPRepository();
const sessionRepo = new SessionRepository();
const passwordService = new PasswordService();
const emailService = new EmailService();
const tokenService = new TokenService();

export class AuthController {
  async register(request: FastifyRequest, reply: FastifyReply) {
    const { email, password } = request.body as any;

    const existingUser = await userRepo.findByEmail(email);
    if (existingUser) {
      return reply.status(400).send({ error: 'Email already exists' });
    }

    const hashedPassword = await passwordService.hash(password);
    const user = await userRepo.create({
      email,
      password: hashedPassword,
      status: 'PENDING_VERIFICATION'
    });

    const code = tokenService.generateOTP();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10);

    await otpRepo.create({
      code,
      expiresAt,
      user: { connect: { id: user.id } }
    });

    await emailService.sendOTP(email, code);

    return reply.status(201).send({ message: 'User registered. OTP sent to email.', userId: user.id });
  }

  async verifyOTP(request: FastifyRequest, reply: FastifyReply) {
    const { userId, code } = request.body as any;

    const otp = await otpRepo.findValidOTP(userId, code);
    if (!otp) {
      return reply.status(400).send({ error: 'Invalid or expired OTP' });
    }

    await otpRepo.markAsUsed(otp.id);
    await userRepo.update(userId, { status: 'ACTIVE' });

    return reply.status(200).send({ message: 'Account verified successfully' });
  }

  async login(request: FastifyRequest, reply: FastifyReply) {
    const { email, password } = request.body as any;

    const user = await userRepo.findByEmail(email);
    if (!user) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    if (user.status !== 'ACTIVE') {
      return reply.status(403).send({ error: 'Account not verified or inactive' });
    }

    const isValid = await passwordService.verify(user.password, password);
    if (!isValid) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    const accessToken = await request.server.jwt.sign({ id: user.id, email: user.email }, { expiresIn: '15m' });
    const refreshToken = tokenService.generateRefreshToken();

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await sessionRepo.create({
      refreshToken,
      expiresAt,
      user: { connect: { id: user.id } }
    });

    return reply.status(200).send({ accessToken, refreshToken });
  }

  async refresh(request: FastifyRequest, reply: FastifyReply) {
    const { refreshToken } = request.body as any;

    const session = await sessionRepo.findByRefreshToken(refreshToken);
    if (!session || session.status !== 'ACTIVE' || session.expiresAt < new Date()) {
      return reply.status(401).send({ error: 'Invalid or expired refresh token' });
    }

    const user = await userRepo.findById(session.userId);
    if (!user || user.status !== 'ACTIVE') {
      return reply.status(401).send({ error: 'User inactive or not found' });
    }

    const accessToken = await request.server.jwt.sign({ id: user.id, email: user.email }, { expiresIn: '15m' });
    return reply.status(200).send({ accessToken });
  }

  async logout(request: FastifyRequest, reply: FastifyReply) {
    const { refreshToken } = request.body as any;
    if (refreshToken) {
      const session = await sessionRepo.findByRefreshToken(refreshToken);
      if (session) {
        await sessionRepo.revoke(session.id);
      }
    }
    return reply.status(200).send({ message: 'Logged out successfully' });
  }
}
