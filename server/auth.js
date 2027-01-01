import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { db } from './db.js'

export const auth = Router()

auth.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and password required' })
  }
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email])
  const user = rows[0]
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' })
  }
  req.session.regenerate((error) => {
    if (error) return res.status(500).json({ success: false, message: 'Login failed' })
    req.session.user = { id: user.id, name: user.name, role: user.role }
    res.json({ success: true, data: req.session.user })
  })
})

auth.get('/me', async (req, res) => {
  const id = req.session.user?.id
  if (!id) return res.status(401).json({ success: false, message: 'Not logged in' })
  const [[user]] = await db.query('SELECT id, name, role FROM users WHERE id = ?', [id])
  if (!user) return res.status(401).json({ success: false, message: 'Not logged in' })
  res.json({ success: true, data: user })
})

auth.post('/password', async (req, res) => {
  const id = req.session.user?.id
  if (!id) return res.status(401).json({ success: false, message: 'Not logged in' })
  const { currentPassword, newPassword } = req.body ?? {}
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 8) {
    return res.status(400).json({ success: false, message: 'New password needs at least 8 characters' })
  }
  const [[user]] = await db.query('SELECT password_hash FROM users WHERE id = ?', [id])
  if (!user || !(await bcrypt.compare(currentPassword, user.password_hash))) {
    return res.status(400).json({ success: false, message: 'Current password is wrong' })
  }
  const hash = await bcrypt.hash(newPassword, 12)
  await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, id])
  res.json({ success: true })
})

auth.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid')
    res.json({ success: true })
  })
})