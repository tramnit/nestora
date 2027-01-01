import { Router } from 'express'
import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'
import { db } from './db.js'
import { requireRole } from './middleware.js'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export const images = Router()
const team = requireRole('admin', 'staff')
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } })

images.get('/:id/images', async (req, res) => {
  const [rows] = await db.query(
    'SELECT id, image_url, is_primary FROM property_images WHERE property_id = ? ORDER BY is_primary DESC, id',
    [req.params.id],
  )
  res.json({ success: true, data: rows })
})

images.post('/:id/images', team, upload.single('image'), async (req, res) => {
  const id = req.params.id
  const [found] = await db.query('SELECT id FROM properties WHERE id = ?', [id])
  if (!found.length || !req.file) return res.status(400).json({ success: false, message: 'Invalid upload' })

  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: 'nestora', allowed_formats: ['jpg', 'png', 'webp'] },
        (error, data) => (error ? reject(error) : resolve(data)))
      .end(req.file.buffer)
  })
  const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM property_images WHERE property_id = ?', [id])
  await db.query(
    'INSERT INTO property_images (property_id, image_url, public_id, is_primary) VALUES (?, ?, ?, ?)',
    [id, result.secure_url, result.public_id, total === 0],
  )
  res.status(201).json({ success: true })
})

images.patch('/:id/images/:imageId/primary', team, async (req, res) => {
  const { id, imageId } = req.params
  const [found] = await db.query('SELECT id FROM property_images WHERE id = ? AND property_id = ?', [imageId, id])
  if (!found.length) return res.status(404).json({ success: false, message: 'Image not found' })
  await db.query('UPDATE property_images SET is_primary = (id = ?) WHERE property_id = ?', [imageId, id])
  res.json({ success: true })
})

images.delete('/:id/images/:imageId', team, async (req, res) => {
  const { id, imageId } = req.params
  const [[image]] = await db.query('SELECT * FROM property_images WHERE id = ? AND property_id = ?', [imageId, id])
  if (!image) return res.status(404).json({ success: false, message: 'Image not found' })
  await cloudinary.uploader.destroy(image.public_id)
  await db.query('DELETE FROM property_images WHERE id = ?', [imageId])
  if (image.is_primary) {
    await db.query('UPDATE property_images SET is_primary = TRUE WHERE property_id = ? ORDER BY id LIMIT 1', [id])
  }
  res.json({ success: true })
})