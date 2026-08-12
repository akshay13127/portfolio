import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { photosApi } from '@/lib/api'
import type { Photo } from '@/types'

const CATEGORY_TABS = [
  { value: '', label: 'All' },
  { value: 'profile',  label: 'Profile'  },
  { value: 'work',     label: 'At Work'  },
  { value: 'speaking', label: 'Speaking' },
  { value: 'travel',   label: 'Travel'   },
]

export function PhotoGallerySection() {
  const [activeCategory, setActiveCategory] = useState('')
  const [lightbox, setLightbox] = useState<number | null>(null)

  const { data: photos = [] } = useQuery<Photo[]>({
    queryKey: ['photos', activeCategory],
    queryFn: async () => {
      const { data } = await photosApi.list(activeCategory || undefined)
      return data.results ?? data
    },
  })

  const openLightbox = (idx: number) => setLightbox(idx)
  const closeLightbox = () => setLightbox(null)
  const prev = () => setLightbox(i => (i! - 1 + photos.length) % photos.length)
  const next = () => setLightbox(i => (i! + 1) % photos.length)

  return (
    <section className="py-24 px-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-12"
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="h-px w-10 bg-neon-red" />
          <span className="font-mono text-xs uppercase tracking-widest text-neon-red">Gallery</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h2 className="font-display text-6xl md:text-7xl leading-none tracking-wide">
            BEHIND
            <br />
            <span style={{ WebkitTextStroke: '1px rgba(255,45,32,0.35)', color: 'transparent' }}>
              THE CODE
            </span>
          </h2>
          {/* Category filter */}
          <div className="flex flex-wrap gap-2">
            {CATEGORY_TABS.map(({ value, label }) => (
              <button key={value} onClick={() => setActiveCategory(value)}
                className={`font-mono text-[11px] uppercase tracking-widest px-4 py-1.5 border transition-all ${
                  activeCategory === value
                    ? 'border-neon-red text-neon-red bg-red-500/10'
                    : 'border-white/5 text-white/30 hover:border-white/20'
                }`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {photos.length === 0 ? (
        <div className="border border-dashed border-white/10 p-16 text-center">
          <div className="font-display text-6xl text-white/5 mb-3">PHOTOS</div>
          <p className="font-mono text-xs text-white/20">Upload photos from the Admin → Photos section.</p>
        </div>
      ) : (
        /* Masonry-style grid */
        <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
          {photos.map((photo, i) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="break-inside-avoid cursor-pointer group relative overflow-hidden"
              onClick={() => openLightbox(i)}
            >
              <img
                src={photo.image}
                alt={photo.caption || `Photo ${i + 1}`}
                className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-dark-base/0 group-hover:bg-dark-base/50 transition-all flex items-end p-3">
                {photo.caption && (
                  <span className="font-mono text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-wider">
                    {photo.caption}
                  </span>
                )}
              </div>
              {/* Category badge */}
              <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="tag-chip tag-chip-red text-[9px]">{photo.category}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && photos[lightbox] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center"
            onClick={closeLightbox}
          >
            <button onClick={closeLightbox}
              className="absolute top-4 right-4 p-2 text-white/60 hover:text-white glass border border-white/10">
              <X size={20} />
            </button>
            <button onClick={e => { e.stopPropagation(); prev() }}
              className="absolute left-4 p-3 text-white/60 hover:text-white glass border border-white/10">
              <ChevronLeft size={20} />
            </button>
            <button onClick={e => { e.stopPropagation(); next() }}
              className="absolute right-4 p-3 text-white/60 hover:text-white glass border border-white/10">
              <ChevronRight size={20} />
            </button>

            <motion.img
              key={lightbox}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={photos[lightbox].image}
              alt={photos[lightbox].caption}
              className="max-w-[90vw] max-h-[85vh] object-contain"
              onClick={e => e.stopPropagation()}
            />
            {photos[lightbox].caption && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-xs text-white/50 uppercase tracking-wider">
                {photos[lightbox].caption}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
