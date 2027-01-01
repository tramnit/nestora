import mysql from 'mysql2/promise'

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // hanya untuk MySQL di komputer sendiri
  allowPublicKeyRetrieval: process.env.DB_HOST === 'localhost',
})