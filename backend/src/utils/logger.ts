/**
 * @summary
 * A simple logger utility. Can be replaced with a more robust logger like Winston.
 */

const log = (level: 'info' | 'warn' | 'error', message: string, data?: any) => {
  const timestamp = new Date().toISOString();
  if (data) {
    console[level](`[${timestamp}] [${level.toUpperCase()}] ${message}`, data);
  } else {
    console[level](`[${timestamp}] [${level.toUpperCase()}] ${message}`);
  }
};

export const logger = {
  info: (message: string, data?: any) => log('info', message, data),
  warn: (message: string, data?: any) => log('warn', message, data),
  error: (message: string, data?: any) => log('error', message, data),
};
