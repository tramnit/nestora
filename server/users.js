import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { db } from './db.js'
import { requireRole } from './middleware.js'

export const admin = Router()
const onlyAdmin = requireRole('admin')
const roles = ['admin', 'staff']
const fail = (res, code, message) => res.status(code).json({ success: false, message })

admin.get('/stats', onlyAdmin, async (req, res) => {
  const [properties] = await db.query('SELECT status, COUNT(*) AS total FROM properties GROUP BY status')
  const [inquiries] = await db.query('SELECT status, COUNT(*) AS total FROM inquiries GROUP BY status')
  res.json({ success: true, data: { properties, inquiries } })
})

admin.get('/users', onlyAdmin, async (req, res) => {
  const [rows] = await db.query('SELECT id, name, email, role FROM users ORDER BY id')
  res.json({ success: true, data: rows })
})

admin.post('/users', onlyAdmin, async (req, res) => {
  const { name, email, password, role } = req.body ?? {}
  const valid = typeof name === 'string' && name.trim()
    && typeof email === 'string' && /^\S+@\S+\.\S+$/.test(email)
    && typeof password === 'string' && password.length >= 8
    && roles.includes(role)
  if (!valid) return fail(res, 400, 'Check the data. Password needs at least 8 characters.')
  try {
    const hash = await bcrypt.hash(password, 12)
    await db.query('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name.trim(), email, hash, role])
    res.status(201).json({ success: true })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return fail(res, 409, 'Email already used')
    throw error
  }
})

admin.patch('/users/:id/role', onlyAdmin, async (req, res) => {
  const role = req.body?.role
  if (!roles.includes(role)) return fail(res, 400, 'Invalid role')
  if (Number(req.params.id) === req.session.user.id) return fail(res, 400, 'You cannot change your own role')
  await db.query('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id])
  res.json({ success: true })
})

admin.delete('/users/:id', onlyAdmin, async (req, res) => {
  if (Number(req.params.id) === req.session.user.id) return fail(res, 400, 'You cannot delete your own account')
  await db.query('DELETE FROM users WHERE id = ?', [req.params.id])
  res.json({ success: true })
})