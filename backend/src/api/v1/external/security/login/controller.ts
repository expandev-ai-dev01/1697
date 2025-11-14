import { Request, Response, NextFunction } from 'express';
import { loginSchema } from '@/services/security/loginValidation';
import { loginService } from '@/services/security/loginService';
import { successResponse, errorResponse } from '@/utils/response';
import { logger } from '@/utils/logger';

/**
 * @api {post} /external/security/login User Login
 * @apiName UserLogin
 * @apiGroup Security
 * @apiVersion 1.0.0
 *
 * @apiDescription Authenticates a user and returns a JWT upon success.
 *
 * @apiParam {String} email User's email address.
 * @apiParam {String} password User's password.
 * @apiParam {Boolean} [rememberMe] If true, token will have an extended expiration.
 *
 * @apiSuccess {Object} user User's basic information.
 * @apiSuccess {String} token The JWT for the session.
 *
 * @apiError {String} InvalidCredentials Email or password is incorrect.
 * @apiError {String} AccountLocked The account is temporarily locked due to too many failed attempts.
 * @apiError {String} SessionLimitExceeded The user has reached the maximum number of active sessions.
 * @apiError {String} ValidationError The request body is invalid.
 */
export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
      return res
        .status(400)
        .json(errorResponse('Validation failed', 'ValidationError', validation.error.errors));
    }

    const { email, password, rememberMe } = validation.data;
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'] || 'unknown';

    const result = await loginService({
      email,
      password,
      rememberMe: rememberMe || false,
      ipAddress,
      userAgent,
    });

    return res.status(200).json(successResponse(result));
  } catch (error: any) {
    logger.error('Login failed', { error: error.message });

    if (error.message === 'InvalidCredentials') {
      return res
        .status(401)
        .json(errorResponse('Invalid email or password.', 'InvalidCredentials'));
    }
    if (error.message === 'AccountLocked') {
      return res.status(403).json(errorResponse('Account is temporarily locked.', 'AccountLocked'));
    }
    if (error.message === 'SessionLimitExceeded') {
      return res
        .status(429)
        .json(errorResponse('Maximum number of active sessions reached.', 'SessionLimitExceeded'));
    }

    return next(error);
  }
}
