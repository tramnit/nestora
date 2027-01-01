import { Link } from 'react-router'

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })

export default function PropertyCard({ property: p }) {
  return (
    <Link to={`/properties/${p.slug}`} className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white hover:border-brand">
      <div className="relative h-56 overflow-hidden bg-sky">
        {p.image && <img src={p.image} alt={p.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
        <span className="absolute left-3 top-3 rounded-md bg-brand px-3 py-1 text-xs font-semibold text-white">
          {p.status === 'sold' ? 'Sold' : 'For sale'}
        </span>
      </div>
      <div className="p-5">
        <p className="text-xl font-extrabold text-brand">{rupiah.format(p.price)}</p>
        <h3 className="mt-1 font-bold">{p.title}</h3>
        <p className="text-sm text-slate-500">{p.type} in {p.location}</p>
        <div className="mt-4 flex gap-5 border-t border-slate-100 pt-3 text-sm font-medium">
          <span>{p.bedrooms} beds</span>
          <span>{p.bathrooms} baths</span>
          {p.building_area > 0 && <span>{p.building_area} m²</span>}
        </div>
      </div>
    </Link>
  )
}
