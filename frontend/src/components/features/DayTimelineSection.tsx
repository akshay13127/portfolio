import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { dayTimelineApi } from '@/lib/api'
import type { DayTimelineItem } from '@/types'

const CATEGORY_CONFIG = {
  morning:  { color: '#FFBE0B', label: 'Morning'    },
  work:     { color: '#FF2D20', label: 'Deep Work'  },
  break:    { color: '#34d399', label: 'Break'      },
  learning: { color: '#7eb3ff', label: 'Learning'   },
  evening:  { color: '#c084fc', label: 'Evening'    },
  other:    { color: '#fb923c', label: 'Other'      },
}

const FALLBACK: DayTimelineItem[] = [
  { id:1,  order:0,  time:'6:30 AM',  emoji:'🌅', category:'morning',  title:'Wake Up + Journaling',
    description:'No phone for 30 min. Write 3 intentions for the day. Cold shower.' },
  { id:2,  order:1,  time:'7:00 AM',  emoji:'☕', category:'morning',  title:'Coffee + Tech News',
    description:'Hacker News, GitHub trending, engineering blogs. Stay current in 20 minutes.' },
  { id:3,  order:2,  time:'7:30 AM',  emoji:'📖', category:'learning', title:'Morning Study Block',
    description:'Read a chapter of DDIA or work through a system design concept.' },
  { id:4,  order:3,  time:'8:30 AM',  emoji:'🎯', category:'work',     title:'Deep Work Block 1',
    description:'Most important coding task of the day. Slack closed, phone on DND. 90 minutes pure focus.' },
  { id:5,  order:4,  time:'10:00 AM', emoji:'🏃', category:'break',    title:'Walk + Stretch',
    description:'15-min walk outside. Movement resets cognitive load.' },
  { id:6,  order:5,  time:'10:30 AM', emoji:'💻', category:'work',     title:'Code Review + PRs',
    description:'Review open PRs, respond to GitHub comments, triage emails.' },
  { id:7,  order:6,  time:'12:00 PM', emoji:'🍱', category:'break',    title:'Lunch',
    description:'Cook or grab something. Full break from screens.' },
  { id:8,  order:7,  time:'1:00 PM',  emoji:'🚀', category:'work',     title:'Deep Work Block 2',
    description:'Feature development, debugging, or architecture planning.' },
  { id:9,  order:8,  time:'3:30 PM',  emoji:'🤝', category:'break',    title:'Calls & Collaboration',
    description:'All meetings scheduled here. Never before 3:30 — protect mornings.' },
  { id:10, order:9,  time:'5:00 PM',  emoji:'📚', category:'learning', title:'Daily Build Project',
    description:'28-day daily build tracker. Building something small but complete every day.' },
  { id:11, order:10, time:'6:30 PM',  emoji:'🏋️', category:'break',   title:'Gym / Workout',
    description:'45 minutes. Non-negotiable — skipping = bad sleep = bad code.' },
  { id:12, order:11, time:'8:00 PM',  emoji:'🍽️', category:'evening', title:'Dinner + Decompress',
    description:'Cook something proper. Watch something. Family call if time zones align.' },
  { id:13, order:12, time:'9:30 PM',  emoji:'🌙', category:'evening',  title:'Portfolio / Side Projects',
    description:'Low-pressure creative work. No hard deadlines.' },
  { id:14, order:13, time:'11:00 PM', emoji:'📖', category:'evening',  title:'Reading + Wind Down',
    description:'Non-tech book 30 min. Lights out by 11:30. 7.5 hours sleep is sacred.' },
]

function TimelineCard({ item, index, isActive, onClick }: {
  item: DayTimelineItem
  index: number
  isActive: boolean
  onClick: () => void
}) {
  const cfg = CATEGORY_CONFIG[item.category] ?? CATEGORY_CONFIG.other

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.04 }}
      onClick={onClick}
      className="relative shrink-0 cursor-pointer"
      style={{ width: 200 }}
    >
      {/* Connector line to next card */}
      {index < FALLBACK.length - 1 && (
        <div className="absolute top-5 left-full w-8 h-px opacity-30"
          style={{ background: cfg.color }} />
      )}

      <motion.div
        animate={{
          y: isActive ? -8 : 0,
          scale: isActive ? 1.02 : 1,
        }}
        transition={{ duration: 0.25 }}
        className="glass border p-5 h-full transition-colors duration-200"
        style={{
          borderColor: isActive ? cfg.color : 'rgba(255,255,255,0.05)',
        }}
      >
        {/* Time + dot */}
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono text-[10px] uppercase tracking-wider text-white/30">
            {item.time}
          </span>
          <div className="w-2 h-2 rounded-full" style={{ background: cfg.color }} />
        </div>

        {/* Emoji + title */}
        <div className="mb-2">
          <span className="text-2xl block mb-2">{item.emoji}</span>
          <h4 className="font-display text-sm tracking-wide text-white leading-tight">
            {item.title}
          </h4>
        </div>

        {/* Category chip */}
        <span
          className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 border rounded-sm"
          style={{
            color: cfg.color,
            borderColor: `${cfg.color}33`,
            background: `${cfg.color}11`,
          }}
        >
          {cfg.label}
        </span>

        {/* Description — only when active */}
        <motion.div
          animate={{ height: isActive ? 'auto' : 0, opacity: isActive ? 1 : 0 }}
          transition={{ duration: 0.25 }}
          className="overflow-hidden"
        >
          <p className="font-mono text-[10px] text-white/40 leading-relaxed mt-3 pt-3 border-t border-white/5">
            {item.description}
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export function DayTimelineSection() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  const { data: items = [] } = useQuery<DayTimelineItem[]>({
    queryKey: ['day-timeline'],
    queryFn: async () => {
      const { data } = await dayTimelineApi.list()
      return data.results ?? data
    },
  })

  const display = items.length > 0 ? items : FALLBACK

  return (
    <section className="py-24 overflow-hidden">
      <div className="px-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-14"
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-10 bg-neon-red" />
            <span className="font-mono text-xs uppercase tracking-widest text-neon-red">
              24 Hours
            </span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end gap-4 justify-between">
            <h2 className="font-display text-6xl md:text-7xl leading-none tracking-wide">
              DAY IN
              <br />
              <span style={{ WebkitTextStroke: '1px rgba(255,45,32,0.4)', color: 'transparent' }}>
                MY LIFE
              </span>
            </h2>
            <p className="font-mono text-xs text-white/25 max-w-xs leading-relaxed">
              Scroll through a typical day. Click any card for details.
            </p>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-6">
            {(Object.entries(CATEGORY_CONFIG) as [string, { color: string; label: string }][]).map(
              ([, { color, label }]) => (
                <div key={label} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                  <span className="font-mono text-[10px] uppercase tracking-wider text-white/30">
                    {label}
                  </span>
                </div>
              )
            )}
          </div>
        </motion.div>
      </div>

      {/* Scrollable timeline */}
      <div
        className="flex gap-4 overflow-x-auto pb-8 px-6 md:px-[max(1.5rem,calc(50vw-42rem))]"
        style={{ scrollbarWidth: 'none' }}
      >
        {display.map((item, i) => (
          <TimelineCard
            key={item.id}
            item={item}
            index={i}
            isActive={activeIdx === i}
            onClick={() => setActiveIdx(activeIdx === i ? null : i)}
          />
        ))}
        <div className="shrink-0 w-6" />
      </div>

      <div className="px-6 max-w-7xl mx-auto mt-2">
        <span className="font-mono text-[10px] text-white/15 uppercase tracking-wider">
          ← scroll →
        </span>
      </div>
    </section>
  )
}