import { useState } from 'react'

export default function ChangePassword() {
  const [message, setMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    const form = e.target
    const res = await fetch('/api/auth/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    })
    const json = await res.json()
    setMessage(json.success ? 'Password updated.' : json.message)
    if (json.success) form.reset()
  }

  return (
    <section className="mt-10 max-w-sm">
      <h2 className="text-2xl font-bold text-[#1E3A5F]">Settings</h2>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
        <input className="rounded border px-3 py-2" type="password" name="currentPassword" placeholder="Current password" autoComplete="current-password" required />
        <input className="rounded border px-3 py-2" type="password" name="newPassword" placeholder="New password (min. 8)" autoComplete="new-password" minLength={8} required />
        <button className="rounded bg-[#1E3A5F] py-2 text-white">Change Password</button>
        {message && <p>{message}</p>}
      </form>
    </section>
  )
}