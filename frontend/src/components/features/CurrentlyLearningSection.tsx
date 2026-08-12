import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, Youtube, Code2, FileText, Zap, ExternalLink } from 'lucide-react'
import { learningApi } from '@/lib/api'
import type { LearningItem } from '@/types'

const RESOURCE_ICONS = {
  course:  { Icon: Zap,       color: '#FFBE0B' },
  book:    { Icon: BookOpen,  color: '#7eb3ff' },
  video:   { Icon: Youtube,   color: '#FF2D20' },
  docs:    { Icon: FileText,  color: '#34d399' },
  project: { Icon: Code2,     color: '#c084fc' },
  other:   { Icon: Zap,       color: '#fb923c' },
}

const STATUS_STYLE = {
  active:    { label: 'Active',    dot: '#34d399', text: 'text-emerald-400' },
  paused:    { label: 'Paused',    dot: '#FFBE0B', text: 'text-neon-yellow'  },
  completed: { label: 'Completed', dot: '#7eb3ff', text: 'text-blue-400'    },
}

const FALLBACK: LearningItem[] = [
  { id:1, order:0, title:'Kubernetes Advanced Patterns', resource_type:'course',
    source:'Linux Foundation', url:'', progress:65, status:'active',
    started_at:'2025-03-01', notes:'CKA prep — focusing on network policies and RBAC' },
  { id:2, order:1, title:'Designing Data-Intensive Applications', resource_type:'book',
    source:'Martin Kleppmann', url:'', progress:48, status:'active',
    started_at:'2025-02-15', notes:'Chapter 7: Transactions — mind-blowing on isolation levels' },
  { id:3, order:2, title:'Building LLM Applications with LangChain', resource_type:'video',
    source:'YouTube / FreeCodeCamp', url:'', progress:80, status:'active',
    started_at:'2025-04-01', notes:'RAG patterns and agent tools' },
  { id:4, order:3, title:'Rust for Systems Programming', resource_type:'book',
    source:"The Rust Programming Language", url:'', progress:20, status:'paused',
    started_at:'2025-01-10', notes:'Paused to focus on K8s. Will resume.' },
  { id:5, order:4, title:'React Server Components Deep Dive', resource_type:'docs',
    source:'react.dev', url:'https://react.dev', progress:100, status:'completed',
    started_at:'2025-02-01', notes:'Applied to this portfolio' },
]

function LearningCard({ item, index }: { item: LearningItem; index: number }) {
  const res = RESOURCE_ICONS[item.resource_type]
  const st  = STATUS_STYLE[item.status]
  const { Icon, color } = res

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.07 }}
      className="glass border border-white/5 p-5 hover:border-white/10 transition-all group"
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="w-10 h-10 shrink-0 flex items-center justify-center border border-white/5 bg-dark-card group-hover:border-white/10 transition-colors">
          <Icon size={16} style={{ color }} />
        </div>

        <div className="flex-1 min-w-0">
          {/* Top row */}
          <div className="flex items-start justify-between gap-3 mb-1">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="font-mono text-[9px] uppercase tracking-wider text-white/25">
                  {item.resource_type} · {item.source}
                </span>
              </div>
              <h4 className="font-display text-base tracking-wide text-white group-hover:text-neon-yellow transition-colors">
                {item.title}
              </h4>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: st.dot }} />
              <span className={`font-mono text-[10px] uppercase tracking-wider ${st.text}`}>
                {st.label}
              </span>
              {item.url && (
                <a href={item.url} target="_blank" rel="noopener noreferrer"
                  className="ml-1 text-white/20 hover:text-neon-red transition-colors">
                  <ExternalLink size={11} />
                </a>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div className="mb-2">
            <div className="flex justify-between mb-1">
              <span className="font-mono text-[10px] text-white/25">Progress</span>
              <span className="font-mono text-[10px]" style={{ color }}>{item.progress}%</span>
            </div>
            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${item.progress}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${color}, ${color}88)` }}
              />
            </div>
          </div>

          {/* Notes */}
          {item.notes && (
            <p className="font-mono text-[10px] text-white/30 leading-relaxed italic">
              → {item.notes}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export function CurrentlyLearningSection() {
  const { data: items = [] } = useQuery<LearningItem[]>({
    queryKey: ['learning'],
    queryFn: async () => {
      const { data } = await learningApi.list()
      return data.results ?? data
    },
    refetchInterval: 60_000, // auto-refresh every 60s
  })

  const display = items.length > 0 ? items : FALLBACK
  const active    = display.filter(i => i.status === 'active')
  const paused    = display.filter(i => i.status === 'paused')
  const completed = display.filter(i => i.status === 'completed')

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
          <span className="font-mono text-xs uppercase tracking-widest text-neon-red">
            Always Growing
          </span>
          {/* Live indicator */}
          <div className="flex items-center gap-1.5 ml-auto glass border border-emerald-500/20 px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">Live</span>
          </div>
        </div>
        <h2 className="font-display text-6xl md:text-7xl leading-none tracking-wide">
          CURRENTLY
          <br />
          <span style={{ WebkitTextStroke: '1px rgba(255,45,32,0.4)', color: 'transparent' }}>
            LEARNING
          </span>
        </h2>
      </motion.div>

      {/* Active */}
      {active.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-xs uppercase tracking-wider text-emerald-400">Active Now</span>
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
            {active.map((item, i) => <LearningCard key={item.id} item={item} index={i} />)}
          </div>
        </div>
      )}

      {/* Paused */}
      {paused.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-2 h-2 rounded-full bg-neon-yellow" />
            <span className="font-mono text-xs uppercase tracking-wider text-neon-yellow">On Hold</span>
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
            {paused.map((item, i) => <LearningCard key={item.id} item={item} index={i} />)}
          </div>
        </div>
      )}

      {/* Completed */}
      {completed.length > 0 && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            <span className="font-mono text-xs uppercase tracking-wider text-blue-400">Completed</span>
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 opacity-60">
            {completed.map((item, i) => <LearningCard key={item.id} item={item} index={i} />)}
          </div>
        </div>
      )}
    </section>
  )
}
