import { Link } from 'react-router'

export default function Footer() {
  return (
    <footer className="mt-16 bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6 px-5 py-10">
        <div>
          <p className="text-xl font-extrabold">Nestora</p>
          <p className="mt-2 text-sm text-slate-300">A portfolio demo. Listings are sample data.</p>
        </div>
        <div className="flex gap-6 text-sm font-semibold">
          <Link to="/properties">Properties</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>
      </div>
    </footer>
  )
}