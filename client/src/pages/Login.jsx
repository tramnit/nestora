import { useState } from 'react'
import { useNavigate } from 'react-router'

const field = 'mt-1 w-full rounded-lg border border-slate-300 px-4 py-3 font-normal focus:border-brand focus:outline-2 focus:outline-brand'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const json = await res.json()
      if (json.success) navigate('/dashboard')
      else setMessage(json.message)
    } catch {
      setMessage('Cannot reach the server. Try again.')
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-5 pt-10">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 md:grid-cols-2">
        <div className="bg-sky p-8 md:p-12">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">Manage your listings in one place</h1>
          <p className="mt-4 text-slate-600">For NESTORA staff and administrators. Update properties and follow up on inquiries.</p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 bg-white p-8 md:p-12">
          <h2 className="text-2xl font-extrabold">Staff login</h2>
          <label className="text-sm font-semibold">
            Email
            <input className={field} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="text-sm font-semibold">
            Password
            <input className={field} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <button className="rounded-lg bg-brand py-3 font-semibold text-white hover:opacity-90">Log in</button>
          {message && <p role="alert" className="text-sm text-red-600">{message}</p>}
        </form>
      </div>
    </main>
  )
}