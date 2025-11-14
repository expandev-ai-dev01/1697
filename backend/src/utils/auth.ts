import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '@/config';

/**
 * @summary
 * Hashes a password using bcrypt.
 * @param password The plain text password.
 * @returns A promise that resolves to the hashed password.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

/**
 * @summary
 * Compares a plain text password with a hash.
 * @param password The plain text password.
 * @param hash The hashed password to compare against.
 * @returns A promise that resolves to true if passwords match, false otherwise.
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * @summary
 * Generates a JSON Web Token.
 * @param payload The data to include in the token.
 * @param expiresIn The expiration time for the token (e.g., '1h', '30d').
 * @returns The generated JWT string.
 */
export function generateToken(payload: object, expiresIn: string | number): string {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn,
  });
}

/**
 * @summary
 * Verifies a JSON Web Token.
 * @param token The JWT to verify.
 * @returns A promise that resolves to the decoded payload if the token is valid.
 */
export function verifyToken<T>(token: string): Promise<T> {
  return new Promise((resolve, reject) => {
    jwt.verify(token, config.jwt.secret, (err, decoded) => {
      if (err) {
        return reject(err);
      }
      resolve(decoded as T);
    });
  });
}
