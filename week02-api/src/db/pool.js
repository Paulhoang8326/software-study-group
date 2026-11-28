import sql from 'mssql';
import { env } from '../config/env.js';

const sqlConfig = {
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  server: env.db.server,
  port: env.db.port,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  options: {
    encrypt: true,
    trustServerCertificate: true,
  },
};

let poolPromise = null;

export async function getPool() {
  if (!env.db.user || !env.db.password || !env.db.database || !env.db.server) {
    const err = new Error('Missing SQL Server configuration in environment variables (.env)');
    err.statusCode = 500;
    throw err;
  }

  if (!poolPromise) {
    const pool = new sql.ConnectionPool(sqlConfig);
    pool.on('error', (err) => {
      console.error('Lỗi từ SQL Pool:', err);
      poolPromise = null;
    });

    poolPromise = pool.connect().catch((err) => {
      poolPromise = null;
      throw err;
    });
  }

  return poolPromise;
}

export async function testConnection() {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT 1 AS number');
    return result.recordset;
  } catch (err) {
    console.error('Kết nối hoặc truy vấn thất bại:', err.message);
    throw err;
  }
}

export async function getRequest() {
  const pool = await getPool();
  return pool.request();
}
