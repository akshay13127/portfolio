import { useState, useRef } from 'react'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { Star, Quote } from 'lucide-react'
import { testimonialsApi } from '@/lib/api'
import type { Testimonial } from '@/types'

const FALLBACK: Testimonial[] = [
  {
    id: 1, order: 0, featured: true, rating: 5,
    name: 'Sarah Mitchell',
    role: 'Product Manager @ Melorra',
    avatar: null, avatar_url: '', avatar_display: null,
    quote: "Akshaya's payment integration work was outstanding. He delivered a 30% improvement in checkout efficiency and was always professional and communicative throughout the project.",
  },
  {
    id: 2, order: 1, featured: true, rating: 5,
    name: 'Rahul Sharma',
    role: 'CTO @ Dollop Infotech',
    avatar: null, avatar_url: '', avatar_display: null,
    quote: "One of the best backend developers I've worked with. His Django API work was clean, well-documented, and rock-solid. He takes ownership and delivers.",
  },
  {
    id: 3, order: 2, featured: true, rating: 5,
    name: 'Dr. Priya Verma',
    role: 'Director @ Cyber Infrastructure',
    avatar: null, avatar_url: '', avatar_display: null,
    quote: "Akshaya built our hospital management system from scratch. The authentication system he designed has been running flawlessly for 3+ years. Highly recommend.",
  },
  {
    id: 4, order: 3, featured: false, rating: 5,
    name: 'James Rodriguez',
    role: 'Professor @ Indiana Tech',
    avatar: null, avatar_url: '', avatar_display: null,
    quote: "A dedicated student with exceptional problem-solving skills. Akshaya approaches complex systems challenges with both technical rigor and creativity.",
  },
]

function TestimonialCard({ testimonial, index }: { testimonial: Testimonial; index: number }) {
  const avatarSrc = testimonial.avatar_display || testimonial.avatar_url

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="relative glass border border-white/5 p-7 flex flex-col gap-5 min-w-[320px] md:min-w-[380px]"
      whileHover={{ borderColor: 'rgba(255,45,32,0.2)', y: -4 }}
    >
      {/* Quote icon */}
      <Quote size={28} className="text-neon-red/20 absolute top-5 right-5" />

      {/* Stars */}
      <div className="flex gap-1">
        {Array.from({ length: testimonial.rating }).map((_, i) => (
          <Star key={i} size={12} className="text-neon-yellow fill-neon-yellow" />
        ))}
      </div>

      {/* Quote text */}
      <p className="text-white/55 text-sm leading-relaxed flex-1 italic">
        "{testimonial.quote}"
      </p>

      {/* Author */}
      <div className="flex items-center gap-3 pt-3 border-t border-white/5">
        {avatarSrc ? (
          <img src={avatarSrc} alt={testimonial.name}
            className="w-10 h-10 rounded-full object-cover border border-white/10" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-dark-card border border-white/10 flex items-center justify-center shrink-0">
            <span className="font-display text-sm text-neon-red">
              {testimonial.name.charAt(0)}
            </span>
          </div>
        )}
        <div>
          <div className="font-mono text-xs text-white font-medium">{testimonial.name}</div>
          <div className="font-mono text-[10px] text-white/30 mt-0.5">{testimonial.role}</div>
        </div>
      </div>
    </motion.div>
  )
}

export function TestimonialsSection() {
  const { data: testimonials = [] } = useQuery<Testimonial[]>({
    queryKey: ['testimonials'],
    queryFn: async () => {
      const { data } = await testimonialsApi.list()
      return data.results ?? data
    },
  })

  const display = testimonials.length > 0 ? testimonials : FALLBACK
  const [activeIdx, setActiveIdx] = useState(0)

  return (
    <section className="py-24 overflow-hidden">
      <div className="px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-end gap-6 justify-between mb-14"
        >
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-10 bg-neon-red" />
              <span className="font-mono text-xs uppercase tracking-widest text-neon-red">Social Proof</span>
            </div>
            <h2 className="font-display text-6xl md:text-7xl leading-none tracking-wide">
              CLIENT
              <br />
              <span style={{ WebkitTextStroke: '1px rgba(255,45,32,0.35)', color: 'transparent' }}>
                WORDS
              </span>
            </h2>
          </div>
          <p className="font-mono text-xs text-white/25 max-w-xs">
            What colleagues, clients, and collaborators say about working with me.
          </p>
        </motion.div>
      </div>

      {/* Scrollable card row */}
      <div className="pl-6 md:pl-[max(1.5rem,calc(50vw-42rem))] flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide"
        style={{ scrollbarWidth: 'none' }}>
        {display.map((t, i) => (
          <div key={t.id} className="snap-start shrink-0">
            <TestimonialCard testimonial={t} index={i} />
          </div>
        ))}
        {/* Spacer */}
        <div className="shrink-0 w-6" />
      </div>

      {/* Dot nav */}
      <div className="flex justify-center gap-2 mt-8">
        {display.map((_, i) => (
          <button key={i} onClick={() => setActiveIdx(i)}
            className={`h-1 rounded-full transition-all ${i === activeIdx ? 'w-8 bg-neon-red' : 'w-2 bg-white/15'}`} />
        ))}
      </div>
    </section>
  )
}
