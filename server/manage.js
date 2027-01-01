import { Router } from 'express'
import { db } from './db.js'
import { requireRole } from './middleware.js'

export const manage = Router()

function readProperty(body = {}) {
  const data = {
    title: String(body.title ?? '').trim(),
    description: String(body.description ?? '').trim(),
    price: Number(body.price),
    location: String(body.location ?? '').trim(),
    property_type: String(body.type ?? '').trim(),
    bedrooms: Number(body.bedrooms ?? 0),
    bathrooms: Number(body.bathrooms ?? 0),
    land_area: Number(body.land_area ?? 0),
    building_area: Number(body.building_area ?? 0),
    status: body.status ?? 'available',
  }
  const numbers = [data.price, data.bedrooms, data.bathrooms, data.land_area, data.building_area]
  const valid = data.title && data.location && data.property_type && data.price > 0
    && numbers.every((n) => Number.isInteger(n) && n >= 0)
    && ['available', 'sold'].includes(data.status)
  return valid ? data : null
}

const invalid = { success: false, message: 'Invalid property data' }
const notFound = { success: false, message: 'Property not found' }

manage.post('/', requireRole('admin', 'staff'), async (req, res) => {
  const data = readProperty(req.body)
  if (!data) return res.status(400).json(invalid)
  const name = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const slug = `${name}-${Date.now()}`
  const [result] = await db.query('INSERT INTO properties SET ?', [{ ...data, slug, created_by: req.session.user.id }])
  res.status(201).json({ success: true, data: { id: result.insertId, slug } })
})

manage.put('/:id', requireRole('admin', 'staff'), async (req, res) => {
  const data = readProperty(req.body)
  if (!data) return res.status(400).json(invalid)
  const [result] = await db.query('UPDATE properties SET ? WHERE id = ?', [data, req.params.id])
  if (result.affectedRows === 0) return res.status(404).json(notFound)
  res.json({ success: true })
})

manage.delete('/:id', requireRole('admin'), async (req, res) => {
  const [result] = await db.query('DELETE FROM properties WHERE id = ?', [req.params.id])
  if (result.affectedRows === 0) return res.status(404).json(notFound)
  res.json({ success: true })
})