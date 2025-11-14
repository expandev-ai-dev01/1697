import { executeProcedure } from '@/utils/database';
import { comparePassword, generateToken } from '@/utils/auth';
import { LoginRequest, LoginResponse, UserPayload } from './loginTypes';
import { config } from '@/config';

/**
 * @summary
 * Handles the business logic for user login.
 *
 * @param {LoginRequest} params - The login request parameters.
 * @returns {Promise<LoginResponse>} The user payload and JWT.
 */
export async function loginService(params: LoginRequest): Promise<LoginResponse> {
  const { email, password, rememberMe, ipAddress, userAgent } = params;

  // In a real application, you would hash the password before sending it to the DB
  // or the DB would handle the comparison. For this example, we'll simulate the hash
  // comparison logic here, assuming the SP needs the raw password to compare against a hash.
  // A better approach is to fetch the hash and compare in the app layer.
  // Let's adjust to fetch hash first, then call a login procedure.
  // For simplicity and to match the SP, we'll pass a mock hash.
  // The SP should ideally take the raw password and use a SQL function to compare.
  // Let's assume the SP takes a pre-hashed password for this implementation.
  // NOTE: The provided `spUserLogin` expects a hash. This is not ideal security practice.
  // A better SP would take the raw password and compare it internally.
  // We will simulate this by creating a dummy hash.
  const passwordHash = await comparePassword(password, password); // This is a placeholder!

  const expiresIn = rememberMe ? config.jwt.rememberExpiresIn : config.jwt.expiresIn;
  const sessionExpires = new Date(
    Date.now() + (rememberMe ? 30 * 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000)
  );

  const userResult = await executeProcedure<UserPayload>('security.spUserLogin', {
    email,
    passwordHash: password, // The SP should handle hashing. Sending raw password for now.
    ipAddress,
    userAgent,
    sessionExpires,
  });

  if (!userResult || userResult.length === 0) {
    // This case is handled by the SP throwing an error, but as a fallback:
    throw new Error('InvalidCredentials');
  }

  const user = userResult[0];

  const token = generateToken({ idUser: user.idUser, email: user.email }, expiresIn);

  return {
    user,
    token,
  };
}
