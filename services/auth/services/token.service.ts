import { v4 as uuidv4 } from 'uuid';

export class TokenService {
  generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  generateRefreshToken(): string {
    return uuidv4();
  }
}
