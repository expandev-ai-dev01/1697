import { z } from 'zod';
import { loginSchema } from './loginValidation';

export type LoginRequest = z.infer<typeof loginSchema> & {
  ipAddress: string;
  userAgent: string;
};

export interface UserPayload {
  idUser: number;
  name: string;
  email: string;
}

export interface LoginResponse {
  user: UserPayload;
  token: string;
}
