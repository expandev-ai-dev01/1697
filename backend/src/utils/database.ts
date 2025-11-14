import sql, { ConnectionPool, IRecordSet, Request } from 'mssql';
import { config } from '@/config';

let pool: ConnectionPool;

/**
 * @summary
 * Establishes and returns a singleton SQL Server connection pool.
 */
async function getPool(): Promise<ConnectionPool> {
  if (pool) {
    return pool;
  }
  try {
    pool = new ConnectionPool({
      server: config.database.server,
      port: config.database.port,
      user: config.database.user,
      password: config.database.password,
      database: config.database.database,
      options: config.database.options,
      pool: config.database.pool,
    });
    await pool.connect();
    console.log('Database connection pool established.');
    return pool;
  } catch (err) {
    console.error('Database connection failed:', err);
    throw new Error('Failed to establish database connection pool.');
  }
}

/**
 * @summary
 * Executes a stored procedure with the given parameters.
 * @param procedureName The name of the stored procedure to execute.
 * @param params An object containing the parameters for the stored procedure.
 * @returns The result from the database operation.
 */
export async function executeProcedure<T>(
  procedureName: string,
  params: Record<string, any>
): Promise<IRecordSet<T>> {
  const connectionPool = await getPool();
  const request: Request = connectionPool.request();

  for (const key in params) {
    if (Object.prototype.hasOwnProperty.call(params, key)) {
      request.input(key, params[key]);
    }
  }

  const result = await request.execute<T>(procedureName);
  return result.recordset;
}

// Initialize the pool on application start
getPool();
