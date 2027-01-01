import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router'
import ManageProperties from '../components/ManageProperties.jsx'
import InquiryList from '../components/InquiryList.jsx'
import AdminPanel from '../components/AdminPanel.jsx'
import ChangePassword from '../components/ChangePassword.jsx'

function Overview() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((res) => res.json())
      .then((json) => setStats(json.data))
  }, [])

  if (!stats) return <p>Loading...</p>

  const groups = [
    ['Properties', stats.properties, ['available', 'sold']],
    ['Inquiries', stats.inquiries, ['new', 'contacted', 'converted', 'rejected']],
  ]

  return groups.map(([title, rows, statuses]) => {
    const count = (status) => Number(rows.find((r) => r.status === status)?.total ?? 0)
    const total = statuses.reduce((sum, status) => sum + count(status), 0)
    return (
      <section key={title} className="mb-8">
        <h2 className="mb-3 text-lg font-bold">{title} ({total})</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statuses.map((status) => {
            const percent = total ? Math.round((count(status) / total) * 100) : 0
            return (
              <div key={status} className="rounded-2xl bg-white p-5">
                <p className="text-sm font-semibold capitalize">{status}</p>
                <p className="mt-2 text-4xl font-extrabold">{count(status)}</p>
                <div className="mt-4 flex items-center gap-3 text-xs">
                  <div className="h-1.5 flex-1 rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
                  </div>
                  {percent}%
                </div>
              </div>
            )
          })}
        </div>
      </section>
    )
  })
}

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [tab, setTab] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then((json) => {
        setUser(json.data)
        setTab(json.data.role === 'admin' ? 'Overview' : 'Properties')
      })
      .catch(() => navigate('/login'))
  }, [navigate])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    navigate('/login')
  }

  if (!user) return <p className="p-8">Loading...</p>

  const isAdmin = user.role === 'admin'
  const menu = isAdmin
    ? ['Overview', 'Properties', 'Inquiries', 'Users', 'Settings']
    : ['Properties', 'Inquiries', 'Settings']

  return (
    <div className="flex min-h-screen flex-col bg-ink md:flex-row">
      <aside className="flex flex-wrap items-center gap-2 p-4 text-white md:w-60 md:flex-col md:flex-nowrap md:items-stretch">
        <Link to="/" className="mr-4 px-3 py-2 text-xl font-extrabold">Nestora</Link>
        {menu.map((item) => (
          <button key={item} onClick={() => setTab(item)} aria-current={tab === item ? 'page' : undefined}
            className={`rounded-full px-4 py-2.5 text-left text-sm font-semibold ${tab === item ? 'bg-white text-ink' : 'text-slate-300 hover:bg-white/10'}`}>
            {item}
          </button>
        ))}
        <button onClick={logout} className="px-4 py-2.5 text-left text-sm font-semibold text-slate-300 md:mt-auto">Log out</button>
      </aside>

      <main className="min-w-0 flex-1 bg-slate-100 p-5 md:rounded-l-3xl md:p-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight">{tab}</h1>
          <p className="rounded-full bg-white px-4 py-2 text-sm font-semibold">{user.name}, {user.role}</p>
        </header>
        <div className="panel">
          {tab === 'Overview' && <Overview />}
          {tab === 'Properties' && <ManageProperties role={user.role} />}
          {tab === 'Inquiries' && <InquiryList />}
          {tab === 'Users' && isAdmin && <AdminPanel currentId={user.id} />}
          {tab === 'Settings' && <ChangePassword />}
        </div>
      </main>
    </div>
  )
}
