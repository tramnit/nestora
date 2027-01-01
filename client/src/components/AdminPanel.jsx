import { useState, useEffect } from 'react'

const empty = { name: '', email: '', password: '', role: 'staff' }

export default function AdminPanel({ currentId }) {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(empty)
  const [message, setMessage] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    fetch('/api/admin/users').then((r) => r.json()).then((j) => setUsers(j.data ?? []))
  }, [version])

  async function send(url, method, body) {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    })
    const json = await res.json()
    setMessage(json.success ? 'Saved.' : json.message)
    setVersion((v) => v + 1)
    return json.success
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (await send('/api/admin/users', 'POST', form)) setForm(empty)
  }

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold text-[#1E3A5F]">Users</h2>
      <form onSubmit={handleSubmit} className="my-4 flex flex-wrap gap-3">
        <input className="rounded border px-3 py-2" placeholder="Name" value={form.name} onChange={change('name')} required />
        <input className="rounded border px-3 py-2" type="email" placeholder="Email" value={form.email} onChange={change('email')} required />
        <input className="rounded border px-3 py-2" type="password" placeholder="Password (min. 8)" minLength={8} autoComplete="new-password" value={form.password} onChange={change('password')} required />
        <select className="rounded border px-3 py-2" value={form.role} onChange={change('role')}>
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
        </select>
        <button className="rounded bg-[#1E3A5F] px-4 py-2 text-white">Add User</button>
      </form>
      {message && <p>{message}</p>}

      <ul className="divide-y">
        {users.map((u) => (
          <li key={u.id} className="flex flex-wrap justify-between gap-3 py-3">
            <span>{u.name} · {u.email}</span>
            {u.id === currentId ? <span>{u.role} (you)</span> : (
              <span className="flex gap-4">
                <select value={u.role} onChange={(e) => send(`/api/admin/users/${u.id}/role`, 'PATCH', { role: e.target.value })}>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
                <button className="text-red-600" onClick={() => window.confirm(`Delete ${u.name}?`) && send(`/api/admin/users/${u.id}`, 'DELETE')}>Delete</button>
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
