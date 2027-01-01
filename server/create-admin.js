import bcrypt from 'bcryptjs'
import { db } from './db.js'

const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12)
await db.query(
  'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
  ['Admin', process.env.ADMIN_EMAIL, hash, 'admin'],
)
console.log('Admin created')
await db.end()