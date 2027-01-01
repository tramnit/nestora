import { useState, useEffect } from 'react'

export default function ImageManager({ propertyId }) {
  const [images, setImages] = useState([])
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [message, setMessage] = useState('')
  const url = `/api/properties/${propertyId}/images`

  async function load() {
    const json = await (await fetch(url)).json()
    setImages(json.data ?? [])
  }

  useEffect(() => {
    fetch(url).then((res) => res.json()).then((json) => setImages(json.data ?? []))
  }, [url])

  function choose(e) {
    const selected = e.target.files[0]
    setFile(selected)
    setPreview(selected ? URL.createObjectURL(selected) : '')
  }

  async function send(path, options) {
    setMessage('Processing...')
    const res = await fetch(path, options)
    setMessage(res.ok ? '' : 'Failed. Use JPG, PNG, or WebP up to 5 MB.')
    load()
  }

  async function uploadImage() {
    const data = new FormData()
    data.append('image', file)
    await send(url, { method: 'POST', body: data })
    setFile(null)
    setPreview('')
  }

  return (
    <div className="my-4 rounded border p-4">
      <h3 className="font-bold">Property Images</h3>
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} />
      {preview && <img src={preview} alt="Preview" className="my-2 h-32 rounded" />}
      {file && <button type="button" onClick={uploadImage} className="rounded bg-[#1E3A5F] px-4 py-2 text-white">Upload</button>}
      {message && <p>{message}</p>}
      <div className="mt-3 flex flex-wrap gap-3">
        {images.map((img) => (
          <div key={img.id} className="text-sm">
            <img src={img.image_url} alt="Property" className="h-24 w-32 rounded object-cover" />
            {img.is_primary ? <span>Primary</span> : (
              <button type="button" onClick={() => send(`${url}/${img.id}/primary`, { method: 'PATCH' })}>Set primary</button>
            )}
            <button type="button" className="ml-2 text-red-600" onClick={() => send(`${url}/${img.id}`, { method: 'DELETE' })}>Remove</button>
          </div>
        ))}
      </div>
    </div>
  )
}