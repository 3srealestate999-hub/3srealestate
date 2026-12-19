'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, X, Images } from 'lucide-react'

export function PropertyGallery({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null)
  const visible = images.slice(0, 5)
  const extra = images.length - visible.length

  const next = useCallback(() => setOpen((i) => (i === null ? i : (i + 1) % images.length)), [images.length])
  const prev = useCallback(() => setOpen((i) => (i === null ? i : (i - 1 + images.length) % images.length)), [images.length])

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, next, prev])

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 rounded-2xl overflow-hidden">
        {visible.map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`View image ${i + 1} of ${title}`}
            className={`relative bg-gray-200 overflow-hidden group cursor-zoom-in ${
              i === 0 ? 'col-span-2 md:col-span-2 row-span-2 h-72 md:h-80' : 'h-36 md:h-[152px]'
            }`}
          >
            <Image src={src} alt={`${title} image ${i + 1}`} fill sizes="(max-width: 768px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300" />
            {i === visible.length - 1 && extra > 0 && (
              <span className="absolute inset-0 bg-black/55 text-white font-semibold flex items-center justify-center gap-2">
                <Images className="w-5 h-5" /> +{extra} more
              </span>
            )}
          </button>
        ))}
      </div>

      {open !== null && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col" onClick={() => setOpen(null)}>
          <div className="flex items-center justify-between px-4 py-3 text-white/80 text-sm" onClick={(e) => e.stopPropagation()}>
            <span>{open + 1} / {images.length}</span>
            <button onClick={() => setOpen(null)} aria-label="Close" className="p-2 hover:text-white"><X className="w-6 h-6" /></button>
          </div>

          <div className="relative flex-1 min-h-0" onClick={(e) => e.stopPropagation()}>
            <Image src={images[open]} alt={`${title} image ${open + 1}`} fill sizes="100vw" className="object-contain" priority />
            {images.length > 1 && (
              <>
                <button onClick={prev} aria-label="Previous image"
                  className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/25 text-white rounded-full p-3">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button onClick={next} aria-label="Next image"
                  className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/25 text-white rounded-full p-3">
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto p-3 justify-center" onClick={(e) => e.stopPropagation()}>
            {images.map((src, i) => (
              <button key={i} onClick={() => setOpen(i)} aria-label={`Go to image ${i + 1}`}
                className={`relative w-16 h-12 shrink-0 rounded overflow-hidden border-2 ${i === open ? 'border-gold-500' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                <Image src={src} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
