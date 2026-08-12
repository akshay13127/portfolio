import { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { dayTimelineApi } from '@/lib/api'
import type { DayTimelineItem } from '@/types'

const FALLBACK: DayTimelineItem[] = [
  { id:1, order:0, time:'06:30 AM', emoji:'☀️', color:'#FFBE0B', title:'Morning Routine',      description:'Coffee, 20 min walk, review goals for the day. No screens for the first 30 minutes.' },
  { id:2, order:1, time:'07:00 AM', emoji:'📖', color:'#60a5fa', title:'Deep Learning Block',   description:'1 hour of focused study — currently Kubernetes or Rust. No Slack, no notifications.' },
  { id:3, order:2, time:'08:30 AM', emoji:'💻', color:'#FF2D20', title:'Core Dev Work',          description:'Hardest technical problem of the day gets my best energy. Backend architecture, API design, code review.' },
  { id:4, order:3, time:'12:00 PM', emoji:'🍱', color:'#34d399', title:'Lunch & Walk',           description:'Step away from the screen. 20 minute walk helps solve whatever problem I was stuck on.' },
  { id:5, order:4, time:'01:00 PM', emoji:'🔨', color:'#a855f7', title:'Build & Ship',           description:'Daily project work — implementing, debugging, writing tests. Today\'s build adds to the 28-day tracker.' },
  { id:6, order:5, time:'04:00 PM', emoji:'📝', color:'#fb923c', title:'Writing & Docs',         description:'Blog drafts, README updates, architecture diagrams. Communication is as important as code.' },
  { id:7, order:6, time:'06:00 PM', emoji:'🏋️', color:'#FFBE0B', title:'Workout',               description:'Gym or run. Physical health directly impacts coding stamina and problem-solving clarity.' },
  { id:8, order:7, time:'08:00 PM', emoji:'🎮', color:'#60a5fa', title:'Wind Down',              description:'Read, game, or cook. Tomorrow\'s problems can wait. Rest is part of the system.' },
  { id:9, order:8, time:'10:00 PM', emoji:'🌙', color:'#9ca3af', title:'Review & Sleep',         description:'Quick journal: what did I build today? What\'s tomorrow\'s priority? Lights out by 11.' },
]

export function DayInLifeSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  })

  const { data: items = [] } = useQuery<DayTimelineItem[]>({
    queryKey: ['day-timeline'],
    queryFn: async () => {
      const { data } = await dayTimelineApi.list()
      return data.results ?? data
    },
  })

  const display = items.length > 0 ? items : FALLBACK

  return (
    <section ref={containerRef} className="py-24 px-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-20"
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="h-px w-10 bg-purple-400" />
          <span className="font-mono text-xs uppercase tracking-widest text-purple-400">24 Hours</span>
        </div>
        <h2 className="font-display text-6xl md:text-7xl leading-none tracking-wide">
          A DAY IN
          <br />
          <span style={{ WebkitTextStroke: '1px rgba(168,85,247,0.4)', color: 'transparent' }}>
            MY LIFE
          </span>
        </h2>
      </motion.div>

      {/* Timeline */}
      <div className="relative">
        {/* Center vertical line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/5 hidden md:block" />

        <div className="space-y-8">
          {display.map((item, i) => {
            const isLeft = i % 2 === 0

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className={`relative flex items-center gap-6 ${
                  isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                } flex-row`}
              >
                {/* Content card — takes up ~45% */}
                <div className={`flex-1 md:max-w-[45%] ${isLeft ? 'md:text-right' : 'md:text-left'}`}>
                  <motion.div
                    whileHover={{ scale: 1.02, borderColor: `${item.color}40` }}
                    className="glass border border-white/5 p-6 cursor-default transition-colors"
                    style={{ '--hover-border': `${item.color}40` } as React.CSSProperties}
                  >
                    {/* 3D perspective glow on hover */}
                    <div className={`flex items-center gap-3 mb-3 ${isLeft ? 'md:justify-end' : 'justify-start'}`}>
                      <span className="text-2xl">{item.emoji}</span>
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-widest text-white/30">
                          {item.time}
                        </div>
                        <h3 className="font-display text-xl tracking-wide text-white">
                          {item.title}
                        </h3>
                      </div>
                    </div>
                    <p className={`text-sm text-white/45 leading-relaxed ${isLeft ? 'md:text-right' : 'text-left'}`}>
                      {item.description}
                    </p>
                  </motion.div>
                </div>

                {/* Center dot — hidden on mobile, visible on md+ */}
                <div className="hidden md:flex items-center justify-center w-10 shrink-0">
                  <motion.div
                    whileInView={{ scale: [0, 1.3, 1] }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.05 }}
                    className="w-4 h-4 rounded-full border-2 border-white/10 flex items-center justify-center"
                    style={{ borderColor: `${item.color}60` }}
                  >
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: item.color }} />
                  </motion.div>
                </div>

                {/* Spacer for the other side on md+ */}
                <div className="hidden md:block flex-1 md:max-w-[45%]" />

                {/* Mobile: left dot line */}
                <div className="md:hidden absolute left-0 top-1/2 w-3 h-3 rounded-full -translate-y-1/2"
                  style={{ background: item.color, boxShadow: `0 0 10px ${item.color}60` }} />
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
