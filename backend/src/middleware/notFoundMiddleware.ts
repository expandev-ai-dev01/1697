import { Request, Response, NextFunction } from 'express';

/**
 * @summary
 * Middleware to handle requests for routes that do not exist.
 */
export function notFoundMiddleware(req: Request, res: Response, next: NextFunction): void {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
}
