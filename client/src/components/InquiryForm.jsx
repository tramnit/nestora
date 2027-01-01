import { useState } from 'react'

export default function InquiryForm({ propertyId }) {
  const [message, setMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    const form = e.target
    const data = Object.fromEntries(new FormData(form))
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, property_id: propertyId }),
    })
    const json = await res.json()
    setMessage(json.success ? 'Inquiry sent. We will contact you soon.' : json.message)
    if (json.success) form.reset()
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3">
      <h2 className="text-xl font-bold text-[#1E3A5F]">Send Inquiry</h2>
      <input name="name" placeholder="Name" required className="rounded border px-3 py-2" />
      <input name="email" type="email" placeholder="Email" required className="rounded border px-3 py-2" />
      <input name="phone" placeholder="Phone" required className="rounded border px-3 py-2" />
      <textarea name="message" placeholder="Message" required className="rounded border px-3 py-2" />
      <button className="rounded bg-[#1E3A5F] py-2 text-white">Send Inquiry</button>
      {message && <p>{message}</p>}
    </form>
  )
}