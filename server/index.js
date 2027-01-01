import express from 'express'
import { db } from './db.js'
import session from 'express-session'
import mysqlSession from 'express-mysql-session'
import { auth } from './auth.js'
import { manage } from './manage.js'
import { inquiries } from './inquiries.js'
import { images } from './images.js'
import { admin } from './users.js'

const app = express()
app.set('trust proxy', 1)
app.use(express.json())
const MySQLStore = mysqlSession(session)

app.use(session({
  secret: process.env.SESSION_SECRET,
  store: new MySQLStore({}, db),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 8,
  },
}))

app.use('/api/auth', auth)
app.use('/api/properties', manage)
app.use('/api/inquiries', inquiries)
app.use('/api/properties', images)
app.use('/api/admin', admin)
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1')
    res.json({ success: true, message: 'Database connected' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ success: false, message: 'Database error' })
  }
})

const fields = `id, slug, title, price, location,
  property_type AS type, bedrooms, bathrooms,
  description, land_area, building_area, status,
  (SELECT image_url FROM property_images
   WHERE property_id = properties.id AND is_primary LIMIT 1) AS image`

app.get('/api/properties', async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT ${fields} FROM properties ORDER BY id`)
    res.json({ success: true, data: rows })
  } catch (error) {
    console.error(error)
    res.status(500).json({ success: false, message: 'Failed to load properties' })
  }
})

app.get('/api/properties/:slug', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT ${fields} FROM properties WHERE slug = ?`,
      [req.params.slug],
    )
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Property not found' })
    }
    res.json({ success: true, data: rows[0] })
  } catch (error) {
    console.error(error)
    res.status(500).json({ success: false, message: 'Failed to load property' })
  }
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`)
})