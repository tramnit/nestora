import { useState, useEffect } from 'react'
import PropertyCard from '../components/PropertyCard.jsx'

const PER_PAGE = 6

export default function Properties() {
  const [properties, setProperties] = useState([])
  const [message, setMessage] = useState('Loading...')
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [sort, setSort] = useState('asc')
  const [page, setPage] = useState(1)
  const [location, setLocation] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  useEffect(() => {
    fetch('/api/properties')
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then((json) => {
        setProperties(json.data)
        setMessage('')
      })
      .catch(() => setMessage('Failed to load properties.'))
  }, [])

  const locations = [...new Set(properties.map((p) => p.location))]

  const result = properties
    .filter((p) => p.title.toLowerCase().includes(search.toLowerCase()))
    .filter((p) => type === '' || p.type === type)
    .filter((p) => location === '' || p.location === location)
    .filter((p) => maxPrice === '' || p.price <= Number(maxPrice))
    .sort((a, b) => (sort === 'asc' ? a.price - b.price : b.price - a.price))

  const totalPages = Math.max(1, Math.ceil(result.length / PER_PAGE))
  const visible = result.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  // setiap filter berubah, kembali ke halaman 1
  function update(setter, value) {
    setter(value)
    setPage(1)
  }

  return (
    <main className="p-8">
      <div className="mb-6 flex flex-wrap gap-3">
        <input className="rounded border px-3 py-2" placeholder="Search properties" value={search} onChange={(e) => update(setSearch, e.target.value)} />
        <select className="rounded border px-3 py-2" value={type} onChange={(e) => update(setType, e.target.value)}>
          <option value="">All types</option>
          <option value="House">House</option>
          <option value="Villa">Villa</option>
        </select>
        <select className="rounded border px-3 py-2" value={location} onChange={(e) => update(setLocation, e.target.value)}>
          <option value="">All locations</option>
          {locations.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
        <select className="rounded border px-3 py-2" value={maxPrice} onChange={(e) => update(setMaxPrice, e.target.value)}>
          <option value="">Any price</option>
          <option value="1000000000">Up to Rp1 billion</option>
          <option value="3000000000">Up to Rp3 billion</option>
          <option value="5000000000">Up to Rp5 billion</option>
        </select>
        <select className="rounded border px-3 py-2" value={sort} onChange={(e) => update(setSort, e.target.value)}>
          <option value="asc">Price: Low to High</option>
          <option value="desc">Price: High to Low</option>
        </select>
      </div>

      {message && <p>{message}</p>}
      {!message && result.length === 0 && <p>No properties found.</p>}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => <PropertyCard key={p.id} property={p} />)}
      </div>

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button className="rounded border px-4 py-2 disabled:opacity-40" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button className="rounded border px-4 py-2 disabled:opacity-40" disabled={page === totalPages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </main>
  )
}