import { useState, useEffect } from 'react'
import { Link } from 'react-router'
import PropertyCard from '../components/PropertyCard.jsx'

const steps = [
  ['Find a property', 'Filter by location, type, and price to narrow your options.'],
  ['Send an inquiry', 'Ask a question from the property page. No account needed.'],
  ['Arrange a visit', 'Our team contacts you to set a time to see the home.'],
]
const button = 'inline-block rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:opacity-90'

export default function Home() {
  const [items, setItems] = useState([])

  useEffect(() => {
    fetch('/api/properties')
      .then((res) => res.json())
      .then((json) => setItems(json.data ?? []))
      .catch(() => setItems([]))
  }, [])

  const available = items.filter((p) => p.status === 'available')
  const photo = available.find((p) => p.image)?.image
  const locations = [...new Set(available.map((p) => p.location))]
  const stats = [
    [available.length, 'Homes for sale'],
    [locations.length, 'Locations'],
    [new Set(available.map((p) => p.type)).size, 'Property types'],
  ]

  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pt-6">
        <div className="grid overflow-hidden rounded-3xl bg-sky md:grid-cols-2">
          <div className="p-8 pb-20 md:p-14 md:pb-24">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">Find a home that fits your life</h1>
            <p className="my-6 max-w-md text-slate-600">Houses and villas with clear prices and specifications. See one you like and ask us about it.</p>
            <Link to="/properties" className={button}>Browse properties</Link>
          </div>
          {photo && <img src={photo} alt="Home for sale" className="h-72 w-full object-cover md:h-full md:max-h-[34rem]" />}
        </div>
        <dl className="relative mx-auto -mt-10 grid max-w-2xl grid-cols-3 rounded-2xl bg-white p-5 text-center shadow-xl">
          {stats.map(([value, label]) => (
            <div key={label}>
              <dd className="text-3xl font-extrabold">{value}</dd>
              <dt className="text-sm text-slate-500">{label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-3xl font-extrabold tracking-tight">Latest homes for sale</h2>
          <Link to="/properties" className="font-semibold text-brand underline">See all properties</Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {available.slice(-3).reverse().map((p) => <PropertyCard key={p.id} property={p} />)}
        </div>
      </section>

      <section className="bg-sky">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-extrabold tracking-tight">How buying with us works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map(([title, text], i) => (
              <li key={title} className="rounded-2xl bg-white p-6">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-1 text-slate-600">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  )
}
