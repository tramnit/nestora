import { useState, useEffect } from 'react'

export default function PageLoader() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    window.scrollTo(0, 0)
    const timer = setTimeout(() => setVisible(false), 400)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <div role="status" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-white">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-sky border-t-brand" />
      <p className="font-semibold">Loading...</p>
    </div>
  )
}