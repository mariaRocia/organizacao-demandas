import mysql from 'mysql2/promise';

export const dbOptions = {
  host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'nexo_demandas', charset: 'utf8mb4', timezone: 'Z',
};
export const pool = mysql.createPool({ ...dbOptions, waitForConnections: true, connectionLimit: 10 });
