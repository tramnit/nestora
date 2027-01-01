import { db } from './db.js'

export function requireRole(...roles) {
  return async (req, res, next) => {
    const id = req.session.user?.id
    if (!id) return res.status(401).json({ success: false, message: 'Not logged in' })
    // cek ke database, supaya akun yang dihapus atau diubah rolenya langsung berlaku
    const [[user]] = await db.query('SELECT role FROM users WHERE id = ?', [id])
    if (!user) return res.status(401).json({ success: false, message: 'Not logged in' })
    if (!roles.includes(user.role)) return res.status(403).json({ success: false, message: 'Forbidden' })
    next()
  }
}