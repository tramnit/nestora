import { useState, useEffect } from 'react'
import ImageManager from './ImageManager.jsx'

const empty = { title: '', price: '', location: '', type: 'House', bedrooms: 0, bathrooms: 0, land_area: 0, building_area: 0, status: 'available', description: '' }

const inputs = [
  ['title', 'Title', 'text'],
  ['price', 'Price', 'number'],
  ['location', 'Location', 'text'],
  ['bedrooms', 'Bedrooms', 'number'],
  ['bathrooms', 'Bathrooms', 'number'],
  ['land_area', 'Land Area (m²)', 'number'],
  ['building_area', 'Building Area (m²)', 'number'],
  ['description', 'Description', 'text'],
]

export default function ManageProperties({ role }) {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [message, setMessage] = useState('')

  async function load() {
    const res = await fetch('/api/properties')
    const json = await res.json()
    if (json.success) setItems(json.data)
  }

  useEffect(() => {
    fetch('/api/properties')
      .then((res) => res.json())
      .then((json) => setItems(json.data ?? []))
      .catch(() => setMessage('Failed to load properties.'))
  }, [])

  const change = (key, value) => setForm({ ...form, [key]: value })

  function reset() {
    setForm(empty)
    setEditId(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const res = await fetch(editId ? `/api/properties/${editId}` : '/api/properties', {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const json = await res.json()
    if (!json.success) return setMessage(json.message)
    setMessage('Saved.')
    reset()
    load()
  }

  function startEdit(item) {
    const values = {}
    for (const key in empty) values[key] = item[key] ?? empty[key]
    setForm(values)
    setEditId(item.id)
  }

  async function remove(item) {
    if (!window.confirm(`Delete ${item.title}?`)) return
    const res = await fetch(`/api/properties/${item.id}`, { method: 'DELETE' })
    const json = await res.json()
    setMessage(json.success ? 'Deleted.' : json.message)
    if (json.success && item.id === editId) reset()
    load()
  }

  return (
    <section className="mt-8">
      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
        {inputs.map(([key, label, type]) => (
          <label key={key} className="flex flex-col text-sm">
            {label}
            <input className="rounded border px-3 py-2" type={type} value={form[key]} onChange={(e) => change(key, e.target.value)} required={['title', 'price', 'location'].includes(key)} />
          </label>
        ))}
        <label className="flex flex-col text-sm">
          Type
          <select className="rounded border px-3 py-2" value={form.type} onChange={(e) => change('type', e.target.value)}>
            <option>House</option>
            <option>Villa</option>
          </select>
        </label>
        <label className="flex flex-col text-sm">
          Status
          <select className="rounded border px-3 py-2" value={form.status} onChange={(e) => change('status', e.target.value)}>
            <option value="available">Available</option>
            <option value="sold">Sold</option>
          </select>
        </label>
        <div className="flex gap-3 sm:col-span-2">
          <button className="rounded bg-[#1E3A5F] px-4 py-2 text-white">{editId ? 'Update Property' : 'Add Property'}</button>
          {editId && <button type="button" onClick={reset}>Cancel</button>}
        </div>
      </form>

      {editId && <ImageManager key={editId} propertyId={editId} />}

      {message && <p className="my-3">{message}</p>}

      <ul className="mt-6 divide-y">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap justify-between gap-3 py-3">
            <span>{item.title} · Rp {item.price.toLocaleString('id-ID')}</span>
            <span className="flex gap-4">
              <button onClick={() => startEdit(item)}>Edit</button>
              {role === 'admin' && <button className="text-red-600" onClick={() => remove(item)}>Delete</button>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}