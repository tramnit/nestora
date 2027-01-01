import { Router } from 'express'
import { db } from './db.js'
import { requireRole } from './middleware.js'

export const inquiries = Router()
const team = requireRole('admin', 'staff')

inquiries.post('/', async (req, res) => {
  const body = req.body ?? {}
  const [name, email, phone, message] = ['name', 'email', 'phone', 'message']
    .map((key) => String(body[key] ?? '').trim())
  const propertyId = Number(body.property_id)
  const valid = Number.isInteger(propertyId) && name && name.length <= 100
    && /^\S+@\S+\.\S+$/.test(email) && email.length <= 150
    && phone && phone.length <= 30 && message && message.length <= 2000
  if (!valid) return res.status(400).json({ success: false, message: 'Please check your input' })

  const [found] = await db.query('SELECT id FROM properties WHERE id = ?', [propertyId])
  if (found.length === 0) return res.status(404).json({ success: false, message: 'Property not found' })

  await db.query(
    'INSERT INTO inquiries (property_id, name, email, phone, message) VALUES (?, ?, ?, ?, ?)',
    [propertyId, name, email, phone, message],
  )
  res.status(201).json({ success: true })
})

inquiries.get('/', team, async (req, res) => {
  const [rows] = await db.query(
    `SELECT i.*, p.title AS property FROM inquiries i
     JOIN properties p ON p.id = i.property_id ORDER BY i.id DESC`,
  )
  res.json({ success: true, data: rows })
})

inquiries.patch('/:id/status', team, async (req, res) => {
  const status = req.body?.status
  if (!['new', 'contacted', 'converted', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' })
  }
  await db.query('UPDATE inquiries SET status = ? WHERE id = ?', [status, req.params.id])
  res.json({ success: true })
})