import mysql from 'mysql2/promise'

const isLocal = process.env.DB_HOST === 'localhost'

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // TiDB wajib SSL, database lokal tidak
  ssl: isLocal ? undefined : { minVersion: 'TLSv1.2', rejectUnauthorized: true },
  // hanya untuk MySQL di komputer sendiri
  allowPublicKeyRetrieval: isLocal,
})