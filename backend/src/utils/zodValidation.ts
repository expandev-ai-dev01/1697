import { z } from 'zod';

// Example of reusable Zod schemas

/**
 * @summary Validates a foreign key (positive integer).
 */
export const zFk = z.number().int().positive();

/**
 * @summary Validates an optional/nullable foreign key.
 */
export const zNullableFk = z.number().int().positive().nullable();

/**
 * @summary Validates a non-empty string for names (1-100 chars).
 */
export const zName = z.string().min(1).max(100);

/**
 * @summary Validates an optional/nullable string for descriptions (max 500 chars).
 */
export const zNullableDescription = z.string().max(500).nullable();

/**
 * @summary Validates a boolean represented as a bit (0 or 1).
 */
export const zBit = z.number().int().min(0).max(1);
