import { useState, useEffect } from 'react'

export default function Gallery({ propertyId }) {
  const [images, setImages] = useState([])

  useEffect(() => {
    fetch(`/api/properties/${propertyId}/images`)
      .then((res) => res.json())
      .then((json) => setImages(json.data ?? []))
      .catch(() => setImages([]))
  }, [propertyId])

  if (images.length === 0) return <div className="my-4 h-64 rounded-xl bg-slate-200" />

  return (
    <div className="my-4 grid grid-cols-2 gap-3">
      {images.map((img, index) => (
        <img
          key={img.id}
          src={img.image_url}
          alt="Property"
          className={`w-full rounded-xl object-cover ${index === 0 ? 'col-span-2 h-72' : 'h-36'}`}
        />
      ))}
    </div>
  )
}