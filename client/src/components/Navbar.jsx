import { useState } from 'react'
import { NavLink, Link } from 'react-router'

const links = [['/', 'Home'], ['/properties', 'Properties'], ['/about', 'About'], ['/contact', 'Contact']]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-10 border-b border-slate-100 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-5 py-4">
        <Link to="/" className="text-xl font-extrabold tracking-tight">Nestora</Link>
        <button className="md:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
        <div className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-2 pt-4 md:flex md:w-auto md:flex-row md:items-center md:pt-0`}>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}
              className={({ isActive }) => `rounded-lg px-4 py-2 text-sm font-semibold ${isActive ? 'bg-brand text-white' : 'hover:bg-slate-100'}`}>
              {label}
            </NavLink>
          ))}
        </div>
        <Link to="/login" className="hidden text-sm font-semibold md:block">Staff login</Link>
      </nav>
    </header>
  )
}
