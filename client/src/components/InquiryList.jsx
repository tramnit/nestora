import { useState, useEffect } from 'react'

export default function InquiryList() {
  const [items, setItems] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch('/api/inquiries')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setItems(json.data)
        else setMessage(json.message)
      })
      .catch(() => setMessage('Failed to load inquiries.'))
  }, [])

  async function changeStatus(id, status) {
    const res = await fetch(`/api/inquiries/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    const json = await res.json()
    if (!json.success) return setMessage(json.message)
    setItems(items.map((i) => (i.id === id ? { ...i, status } : i)))
  }

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold text-[#1E3A5F]">Inquiries</h2>
      {message && <p>{message}</p>}
      <ul className="divide-y">
        {items.map((i) => (
          <li key={i.id} className="flex flex-wrap justify-between gap-3 py-3">
            <div>
              <p className="font-semibold">{i.name} · {i.property}</p>
              <p className="text-sm text-gray-500">{i.email} · {i.phone}</p>
              <p>{i.message}</p>
            </div>
            <select className="self-start rounded border px-2 py-1" value={i.status} onChange={(e) => changeStatus(i.id, e.target.value)}>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="converted">Converted</option>
              <option value="rejected">Rejected</option>
            </select>
          </li>
        ))}
      </ul>
    </section>
  )
}