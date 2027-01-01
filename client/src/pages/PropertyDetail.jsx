import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router'
import InquiryForm from '../components/InquiryForm.jsx'
import Gallery from '../components/Gallery.jsx'

export default function PropertyDetail() {
  const { slug } = useParams()
  const [property, setProperty] = useState(null)
  const [message, setMessage] = useState('Loading...')

  useEffect(() => {
    fetch(`/api/properties/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then((json) => setProperty(json.data))
      .catch(() => setMessage('Property not found.'))
  }, [slug])

  if (!property) return <p className="p-8">{message}</p>

  return (
    <main className="mx-auto max-w-3xl p-8">
      <Link to="/properties" className="text-sm text-[#1E3A5F]">← Back to properties</Link>
      <Gallery propertyId={property.id} />
      <p className="text-gray-500">{property.type} · {property.location}</p>
      <h1 className="text-3xl font-bold text-[#1E3A5F]">{property.title}</h1>
      <p className="my-2 text-2xl font-bold text-[#C8A45D]">
        Rp {property.price.toLocaleString('id-ID')}
      </p>
      <p>{property.bedrooms} Beds · {property.bathrooms} Baths</p>
      <p>Land {property.land_area ?? '-'} m² · Building {property.building_area ?? '-'} m²</p>
      <p className="mt-4">{property.description}</p>
      <InquiryForm propertyId={property.id} />
    </main>
  )
}