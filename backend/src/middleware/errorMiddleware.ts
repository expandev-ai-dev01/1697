import { Request, Response, NextFunction } from 'express';
import { errorResponse } from '@/utils/response';
import { config } from '@/config';

/**
 * @summary
 * Global error handling middleware.
 * Catches errors from route handlers and other middleware.
 */
export function errorMiddleware(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void {
  console.error(err.stack);

  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  const message = err.message || 'Internal Server Error';

  res
    .status(statusCode)
    .json(
      errorResponse(
        message,
        'ServerError',
        config.env !== 'production' ? { stack: err.stack } : undefined
      )
    );
}
