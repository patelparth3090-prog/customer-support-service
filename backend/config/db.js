import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config({ override: true });

let config = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'opscenter_support',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Parse full connection URL if provided (e.g. mysql://user:pass@host:port/db)
if (process.env.DB_HOST && process.env.DB_HOST.startsWith('mysql://')) {
  try {
    const dbUrl = new URL(process.env.DB_HOST);
    config.host = dbUrl.hostname;
    config.port = dbUrl.port ? parseInt(dbUrl.port) : 3306;
    config.user = dbUrl.username;
    config.password = dbUrl.password;
    config.database = dbUrl.pathname ? dbUrl.pathname.replace(/^\//, '') : 'defaultdb';
  } catch (err) {
    console.error('Failed to parse database connection URL:', err.message);
  }
}

// Enable SSL if running on non-standard port or cloud host (like Aiven)
if (config.port !== 3306 || config.host.includes('aivencloud.com')) {
  config.ssl = {
    rejectUnauthorized: false
  };
}

const pool = mysql.createPool(config);

// Test connection
try {
  const connection = await pool.getConnection();
  console.log('MySQL connected successfully to database:', config.database);
  connection.release();
} catch (err) {
  console.error('MySQL connection error:', err.message);
}

export default pool;
