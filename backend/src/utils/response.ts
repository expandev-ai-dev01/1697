/**
 * @summary
 * Standardized success response format.
 * @param data The payload to be returned.
 * @param metadata Optional metadata for pagination or other info.
 */
export function successResponse<T>(data: T, metadata?: object) {
  return {
    success: true,
    data,
    ...(metadata && { metadata }),
  };
}

/**
 * @summary
 * Standardized error response format.
 * @param message The error message.
 * @param code A machine-readable error code.
 * @param details Optional additional details about the error.
 */
export function errorResponse(message: string, code?: string, details?: any) {
  return {
    success: false,
    error: {
      code: code || 'UNKNOWN_ERROR',
      message,
      ...(details && { details }),
    },
    timestamp: new Date().toISOString(),
  };
}
