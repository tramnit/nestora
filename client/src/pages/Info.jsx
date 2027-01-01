import { Link } from 'react-router'

const button = 'inline-block rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:opacity-90'
const offers = [
  ['Clear listings', 'Every house and villa shows its price, size, and number of rooms.'],
  ['Easy search', 'Filter by location, property type, and budget.'],
  ['Direct inquiries', 'Ask about a home from its page, and our team follows up.'],
]

function Hero({ title, text }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-6">
      <div className="rounded-3xl bg-sky p-8 md:p-14">
        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">{title}</h1>
        <p className="mt-4 max-w-xl text-slate-600">{text}</p>
      </div>
    </section>
  )
}

export function About() {
  return (
    <main>
      <Hero title="Helping you choose a home with clear information"
        text="NESTORA Realty is a fictional property company, created for a portfolio project." />
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">One place for every listing</h2>
          <p className="mt-4 text-slate-600">
            Property details, photos, and buyer questions are kept together, so visitors see
            up-to-date listings and the team can follow up on every inquiry.
          </p>
          <Link to="/properties" className={`${button} mt-6`}>Browse properties</Link>
        </div>
        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {offers.map(([title, text]) => (
            <li key={title} className="border-l-4 border-l-brand py-5 pl-5">
              <h3 className="font-bold">{title}</h3>
              <p className="text-slate-600">{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

export function Contact() {
  const details = [['Email', 'hello@nestora.test'], ['Office', 'BSD City, Tangerang'], ['Hours', 'Monday to Friday, 09.00 - 17.00']]
  return (
    <main>
      <Hero title="Talk to our team" text="These are demo contact details, not a real company." />
      <section className="mx-auto max-w-6xl px-5 py-16">
        <dl className="grid gap-6 md:grid-cols-3">
          {details.map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-slate-200 p-6">
              <dt className="text-sm text-slate-500">{label}</dt>
              <dd className="mt-1 font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <a href="mailto:hello@nestora.test" className={`${button} mt-8`}>Send us an email</a>
      </section>
    </main>
  )
}
