import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, ChevronDown, XCircle, Lightbulb } from 'lucide-react'
import { failedApi } from '@/lib/api'
import type { FailedProject } from '@/types'

const TAG_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  planning:   { bg: 'rgba(251,146,60,0.08)',  text: '#fb923c', border: 'rgba(251,146,60,0.2)'  },
  technical:  { bg: 'rgba(255,45,32,0.08)',   text: '#FF2D20', border: 'rgba(255,45,32,0.2)'   },
  team:       { bg: 'rgba(168,85,247,0.08)',  text: '#a855f7', border: 'rgba(168,85,247,0.2)'  },
  scope:      { bg: 'rgba(234,179,8,0.08)',   text: '#eab308', border: 'rgba(234,179,8,0.2)'   },
  timing:     { bg: 'rgba(6,182,212,0.08)',   text: '#06b6d4', border: 'rgba(6,182,212,0.2)'   },
  technology: { bg: 'rgba(239,68,68,0.08)',   text: '#ef4444', border: 'rgba(239,68,68,0.2)'   },
}

const FALLBACK: FailedProject[] = [
  {
    id: 1, order: 0, created_at: '',
    title: 'E-Commerce Mobile App (React Native)',
    year: '2021',
    what_failed: 'Underestimated mobile performance with complex state management. Redux became a bottleneck. Shipped after 4 months but the app was too slow for real use.',
    what_learned: 'Measure performance from day one. For mobile, simpler state (Zustand/Jotai) beats Redux for most apps. Also — prototype on real devices, not simulators.',
    lesson_tag: 'technical',
    stack: ['React Native', 'Redux', 'Node.js', 'MongoDB'],
  },
  {
    id: 2, order: 1, created_at: '',
    title: 'Social Platform for Developers',
    year: '2020',
    what_failed: 'Built for 6 months without validating if anyone wanted it. Got 12 signups. The problem I was solving was already solved by GitHub Discussions.',
    what_learned: 'Talk to 10 potential users before writing a single line. Problem validation > feature building. Build in public early.',
    lesson_tag: 'planning',
    stack: ['Django', 'Vue.js', 'PostgreSQL', 'AWS'],
  },
  {
    id: 3, order: 2, created_at: '',
    title: 'Real-time Multiplayer Quiz Game',
    year: '2022',
    what_failed: 'WebSocket scaling was brutally hard. At 50 concurrent users, the server died. Didn\'t understand connection pooling or horizontal scaling.',
    what_learned: 'Learn infrastructure before building real-time features at scale. Redis pub/sub + proper connection management is non-negotiable for WebSocket apps.',
    lesson_tag: 'technology',
    stack: ['FastAPI', 'WebSockets', 'React', 'Redis'],
  },
]

export function FailedProjectsSection() {
  const [expanded, setExpanded] = useState<number | null>(null)

  const { data: items = [] } = useQuery<FailedProject[]>({
    queryKey: ['failed-projects'],
    queryFn: async () => {
      const { data } = await failedApi.list()
      return data.results ?? data
    },
  })

  const display = items.length > 0 ? items : FALLBACK

  return (
    <section className="py-24 px-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-14"
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="h-px w-10 bg-orange-500" />
          <span className="font-mono text-xs uppercase tracking-widest text-orange-400">Radical Transparency</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-6xl md:text-7xl leading-none tracking-wide">
              FAILED
              <br />
              <span style={{ WebkitTextStroke: '1px rgba(251,146,60,0.4)', color: 'transparent' }}>
                PROJECTS
              </span>
            </h2>
          </div>
          <div className="glass border border-orange-500/20 px-5 py-4 max-w-xs">
            <div className="flex items-start gap-3">
              <AlertTriangle size={16} className="text-orange-400 mt-0.5 shrink-0" />
              <p className="font-mono text-[11px] text-white/40 leading-relaxed">
                These shipped half-baked, got abandoned, or taught me more than my successful projects. Failures are the best teachers.
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Cards */}
      <div className="space-y-3">
        {display.map((item, i) => {
          const isOpen = expanded === item.id
          const tagStyle = TAG_COLORS[item.lesson_tag] ?? TAG_COLORS.technical

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
            >
              <button
                onClick={() => setExpanded(isOpen ? null : item.id)}
                className="w-full text-left glass border border-white/5 hover:border-orange-500/20 p-6 transition-all group"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    {/* Broken circle icon */}
                    <div className="shrink-0 w-10 h-10 flex items-center justify-center border border-orange-500/20 text-orange-400/60 group-hover:border-orange-500/40 transition-colors">
                      <XCircle size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        {item.year && (
                          <span className="font-mono text-[10px] text-white/25">{item.year}</span>
                        )}
                        <span
                          className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-sm"
                          style={{ background: tagStyle.bg, color: tagStyle.text, border: `1px solid ${tagStyle.border}` }}
                        >
                          {item.lesson_tag}
                        </span>
                      </div>
                      <h3 className="font-display text-xl tracking-wide text-white group-hover:text-orange-300 transition-colors">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden md:flex gap-1.5">
                      {item.stack.slice(0, 3).map(s => (
                        <span key={s} className="font-mono text-[9px] px-2 py-0.5 bg-white/4 border border-white/5 text-white/25">
                          {s}
                        </span>
                      ))}
                    </div>
                    <ChevronDown
                      size={15}
                      className={`text-white/25 transition-transform ${isOpen ? 'rotate-180 text-orange-400' : ''}`}
                    />
                  </div>
                </div>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-6 pt-6 border-t border-white/5 grid md:grid-cols-2 gap-6">
                        {/* What failed */}
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <XCircle size={12} className="text-orange-400" />
                            <span className="font-mono text-[10px] uppercase tracking-widest text-orange-400">
                              What Failed
                            </span>
                          </div>
                          <p className="text-sm text-white/50 leading-relaxed">{item.what_failed}</p>
                        </div>
                        {/* What I learned */}
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <Lightbulb size={12} className="text-neon-yellow" />
                            <span className="font-mono text-[10px] uppercase tracking-widest text-neon-yellow">
                              Key Lesson
                            </span>
                          </div>
                          <p className="text-sm text-white/60 leading-relaxed">{item.what_learned}</p>
                        </div>
                        {/* Full stack */}
                        <div className="md:col-span-2 flex flex-wrap gap-1.5">
                          {item.stack.map(s => (
                            <span key={s} className="font-mono text-[10px] px-2.5 py-1 bg-white/4 border border-white/5 text-white/30">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
