import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, AlertTriangle, Lightbulb, X } from 'lucide-react'
import { failedProjectsApi } from '@/lib/api'
import type { FailedProject } from '@/types'

const FALLBACK: FailedProject[] = [
  {
    id: 1, order: 0, emoji: '💀',
    title: 'Real-time Multiplayer Chess App',
    year: '2021',
    what_it_was: 'A full-stack chess platform with ELO rankings, live games, and spectator mode.',
    what_went_wrong: 'Underestimated WebSocket concurrency at scale. After 50 simultaneous games the server collapsed. Rewrote the socket architecture 3 times. Spent 6 weeks on a project meant to take 2.',
    what_i_learned: 'Learned Redis pub/sub for room management, the importance of connection pooling, and how to load-test before launch. These exact skills landed me my Melorra job.',
    tech_stack: ['Django Channels', 'WebSockets', 'Redis', 'React'],
  },
  {
    id: 2, order: 1, emoji: '🔥',
    title: 'ML-Powered Code Review Tool',
    year: '2022',
    what_it_was: 'A VS Code extension that gave AI-powered code reviews inline using a fine-tuned model.',
    what_went_wrong: 'Model inference was 12 seconds per review. Users hate waiting. Tried caching — helped nothing. The fine-tuning dataset was too small and the model hallucinated bad advice.',
    what_i_learned: 'Model latency matters more than accuracy in dev tools. Learned about quantization, streaming inference, and why product intuition is as important as technical skill.',
    tech_stack: ['Python', 'HuggingFace', 'VS Code API', 'FastAPI'],
  },
  {
    id: 3, order: 2, emoji: '📉',
    title: 'Crypto Portfolio Tracker',
    year: '2022',
    what_it_was: 'A dashboard aggregating multiple exchange APIs with P&L tracking and alerts.',
    what_went_wrong: 'Exchange APIs kept rate-limiting and changing their schemas. Spent more time maintaining API adapters than building features. Launched right as the bear market killed user interest.',
    what_i_learned: 'Third-party API reliability risk is real. Now I always build abstraction layers and fallback mechanisms. Market timing matters for consumer products.',
    tech_stack: ['FastAPI', 'Celery', 'PostgreSQL', 'React'],
  },
]

interface CardProps {
  project: FailedProject
  index: number
}

function FailedCard({ project, index }: CardProps) {
  const [expanded, setExpanded] = useState(false)

  const SECTION_COLORS = {
    what_it_was:     { color: '#7eb3ff', label: 'The Idea' },
    what_went_wrong: { color: '#FF2D20', label: 'What Broke' },
    what_i_learned:  { color: '#FFBE0B', label: 'The Lesson' },
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="glass border border-white/5 overflow-hidden group"
      style={{ borderTopColor: '#FF2D20', borderTopWidth: 2 }}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full text-left p-6 flex items-start justify-between gap-4"
      >
        <div className="flex items-start gap-4">
          <span className="text-3xl mt-0.5 shrink-0">{project.emoji}</span>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="font-mono text-[10px] text-neon-red/70 uppercase tracking-wider border border-red-500/20 px-2 py-0.5">
                {project.year}
              </span>
              <span className="font-mono text-[10px] text-white/20 uppercase tracking-wider flex items-center gap-1">
                <AlertTriangle size={9} /> Failed
              </span>
            </div>
            <h3 className="font-display text-xl tracking-wide text-white group-hover:text-neon-yellow transition-colors">
              {project.title}
            </h3>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {project.tech_stack.map(t => (
                <span key={t} className="font-mono text-[9px] px-2 py-0.5 bg-white/4 border border-white/5 text-white/30">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
        <ChevronDown
          size={16}
          className={`shrink-0 text-white/25 mt-1 transition-transform ${expanded ? 'rotate-180 text-neon-red' : ''}`}
        />
      </button>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6 border-t border-white/5 pt-5 grid md:grid-cols-3 gap-4">
              {(Object.entries(SECTION_COLORS) as [keyof typeof SECTION_COLORS, typeof SECTION_COLORS[keyof typeof SECTION_COLORS]][]).map(([key, { color, label }]) => (
                <div key={key} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                    <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color }}>
                      {label}
                    </span>
                  </div>
                  <p className="text-sm text-white/50 leading-relaxed">
                    {project[key]}
                  </p>
                </div>
              ))}
            </div>

            {/* Key lesson callout */}
            <div className="mx-6 mb-6 glass-red border border-red-500/10 p-4 flex items-start gap-3">
              <Lightbulb size={14} className="text-neon-yellow shrink-0 mt-0.5" />
              <p className="font-mono text-xs text-neon-yellow/70 leading-relaxed">
                <span className="text-neon-yellow font-medium">Key takeaway: </span>
                {project.what_i_learned.split('.')[0]}.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export function FailedProjectsSection() {
  const { data: projects = [] } = useQuery<FailedProject[]>({
    queryKey: ['failed-projects'],
    queryFn: async () => {
      const { data } = await failedProjectsApi.list()
      return data.results ?? data
    },
  })

  const display = projects.length > 0 ? projects : FALLBACK

  return (
    <section className="py-24 px-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-14"
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="h-px w-10 bg-neon-red" />
          <span className="font-mono text-xs uppercase tracking-widest text-neon-red">Radical Transparency</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end gap-4 justify-between">
          <div>
            <h2 className="font-display text-6xl md:text-7xl leading-none tracking-wide">
              THINGS THAT
              <br />
              <span style={{ WebkitTextStroke: '1px rgba(255,45,32,0.4)', color: 'transparent' }}>
                FAILED
              </span>
            </h2>
          </div>
          <p className="font-mono text-xs text-white/25 max-w-xs leading-relaxed">
            Every senior engineer has a graveyard of failed projects.
            Mine taught me more than my successes.
            Click each card to read the full story.
          </p>
        </div>
      </motion.div>

      <div className="space-y-3">
        {display.map((p, i) => (
          <FailedCard key={p.id} project={p} index={i} />
        ))}
      </div>
    </section>
  )
}
