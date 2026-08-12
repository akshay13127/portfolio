import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { dayTimelineApi } from '@/lib/api'
import type { DayTimelineItem } from '@/types'

const CATEGORY_CONFIG = {
  morning:  { color: '#FFBE0B', bg: 'rgba(255,190,11,0.08)',  border: 'rgba(255,190,11,0.2)',  label: 'Morning' },
  work:     { color: '#FF2D20', bg: 'rgba(255,45,32,0.08)',   border: 'rgba(255,45,32,0.2)',   label: 'Deep Work' },
  break:    { color: '#34d399', bg: 'rgba(52,211,153,0.08)',  border: 'rgba(52,211,153,0.2)',  label: 'Break' },
  learning: { color: '#7eb3ff', bg: 'rgba(126,179,255,0.08)', border: 'rgba(126,179,255,0.2)', label: 'Learning' },
  evening:  { color: '#c084fc', bg: 'rgba(192,132,252,0.08)', border: 'rgba(192,132,252,0.2)', label: 'Evening' },
  other:    { color: '#fb923c', bg: 'rgba(251,146,60,0.08)',  border: 'rgba(251,146,60,0.2)',  label: 'Other' },
}

const FALLBACK: DayTimelineItem[] = [
  { id:1, order:0, time:'6:30 AM', emoji:'🌅', category:'morning',  title:'Wake Up + Cold Shower',
    description:'No phone for first 30 minutes. Quick journaling and intention-setting.' },
  { id:2, order:1, time:'7:00 AM', emoji:'☕', category:'morning',  title:'Coffee + News Scan',
    description:'Tech news, GitHub trending, Hacker News. Stay current in 20 minutes.' },
  { id:3, order:2, time:'8:00 AM', emoji:'🎯', category:'work',     title:'Deep Work Block 1',
    description:'Most important task of the day. No Slack, no email. Phone on DND. 2-3 hours of pure focus.' },
  { id:4, order:3, time:'11:00 AM',emoji:'🏃', category:'break',    title:'Walk + Stretch',
    description:'15-minute walk outside. Movement breaks prevent burnout.' },
  { id:5, order:4, time:'11:30 AM',emoji:'💻', category:'work',     title:'Code Review + PRs',
    description:'Review team PRs, respond to comments, merge ready branches.' },
  { id:6, order:5, time:'1:00 PM', emoji:'🍱', category:'break',    title:'Lunch',
    description:'Cook or grab something healthy. Try not to eat at desk.' },
  { id:7, order:6, time:'2:00 PM', emoji:'🚀', category:'work',     title:'Deep Work Block 2',
    description:'Feature development, architecture planning, or bug hunting.' },
  { id:8, order:7, time:'5:00 PM', emoji:'📚', category:'learning', title:'Learning Hour',
    description:'Course, book, or building a mini-project. No distractions.' },
  { id:9, order:8, time:'6:00 PM', emoji:'🏋️', category:'break',   title:'Workout',
    description:'45-min gym session or home workout. Non-negotiable.' },
  { id:10,order:9, time:'7:30 PM', emoji:'🍽️', category:'evening', title:'Dinner + Decompress',
    description:'Cook, watch something, or call family.' },
  { id:11,order:10,time:'9:00 PM', emoji:'🌙', category:'evening',  title:'Side Project / Portfolio',
    description:'The daily build tracker happens here. Low-pressure creative work.' },
  { id:12,order:11,time:'11:00 PM',emoji:'📖', category:'evening',  title:'Reading + Sleep',
    description:'30 min reading (non-tech). Lights out by 11:30.' },
]

function TimelineCard({ item, index, isActive, onClick }: {
  item: DayTimelineItem; index: number; isActive: boolean; onClick: () => void
}) {
  const cfg = CATEGORY_CONFIG[item.category]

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
      {/* Connector line */}
      <div className="absolute top-5 left-full w-8 h-px" style={{ background: cfg.color, opacity: 0.3 }} />

      <motion.div
        animate={{
          borderColor: isActive ? cfg.color : 'rgba(255,255,255,0.05)',
          y: isActive ? -8 : 0,
          scale: isActive ? 1.02 : 1,
        }}
        transition={{ duration: 0.25 }}
        className="glass border p-5 h-full"
        style={{ borderColor: isActive ? cfg.color : 'rgba(255,255,255,0.05)' }}
      >
        {/* Top — time + category dot */}
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono text-[10px] uppercase tracking-wider text-white/30">{item.time}</span>
          <div className="w-2 h-2 rounded-full" style={{ background: cfg.color }} />
        </div>

        {/* Emoji + title */}
        <div className="mb-2">
          <span className="text-2xl block mb-2">{item.emoji}</span>
          <h4 className="font-display text-sm tracking-wide text-white leading-tight">{item.title}</h4>
        </div>

        {/* Category chip */}
        <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 border rounded-sm"
          style={{ color: cfg.color, borderColor: cfg.border, background: cfg.bg }}>
          {cfg.label}
        </span>

        {/* Description on active */}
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
  const scrollRef = useRef<HTMLDivElement>(null)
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
            <span className="font-mono text-xs uppercase tracking-widest text-neon-red">24 Hours</span>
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

          {/* Category legend */}
          <div className="flex flex-wrap gap-3 mt-6">
            {(Object.entries(CATEGORY_CONFIG) as [string, typeof CATEGORY_CONFIG[keyof typeof CATEGORY_CONFIG]][]).map(([key, cfg]) => (
              <div key={key} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ background: cfg.color }} />
                <span className="font-mono text-[10px] uppercase tracking-wider text-white/30">{cfg.label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Scrollable timeline */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-8 px-6 md:px-[max(1.5rem,calc(50vw-42rem))]"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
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

      {/* Scroll hint */}
      <div className="px-6 max-w-7xl mx-auto mt-2">
        <span className="font-mono text-[10px] text-white/15 uppercase tracking-wider">
          ← scroll →
        </span>
      </div>
    </section>
  )
}
