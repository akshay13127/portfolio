import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, Youtube, FileText, ExternalLink, Zap } from 'lucide-react'
import { learningApi } from '@/lib/api'
import type { LearningItem } from '@/types'

const SOURCE_ICONS: Record<string, React.ReactNode> = {
  youtube:  <Youtube size={12} className="text-red-400" />,
  notion:   <FileText size={12} className="text-white/40" />,
  book:     <BookOpen size={12} className="text-neon-yellow" />,
  course:   <Zap size={12} className="text-blue-400" />,
  article:  <FileText size={12} className="text-emerald-400" />,
  manual:   <BookOpen size={12} className="text-white/40" />,
}

const SOURCE_COLORS: Record<string, string> = {
  youtube:  '#ef4444',
  notion:   '#ffffff40',
  book:     '#FFBE0B',
  course:   '#60a5fa',
  article:  '#34d399',
  manual:   '#ffffff40',
}

const FALLBACK: LearningItem[] = [
  { id:1, order:0, is_active:true, emoji:'🦀', title:'Rust — The Book',          source:'book',    url:'https://doc.rust-lang.org/book/', progress:35, started_at:null, updated_at:'' },
  { id:2, order:1, is_active:true, emoji:'⚡', title:'Kubernetes Deep Dive',      source:'course',  url:'', progress:60, started_at:null, updated_at:'' },
  { id:3, order:2, is_active:true, emoji:'🤖', title:'LangChain Crash Course',    source:'youtube', url:'', progress:80, started_at:null, updated_at:'' },
  { id:4, order:3, is_active:true, emoji:'📐', title:'System Design Interview',   source:'book',    url:'', progress:45, started_at:null, updated_at:'' },
  { id:5, order:4, is_active:true, emoji:'🔷', title:'TypeScript Patterns',       source:'article', url:'', progress:70, started_at:null, updated_at:'' },
  { id:6, order:5, is_active:false, emoji:'🐍', title:'FastAPI Advanced Patterns', source:'course',  url:'', progress:100, started_at:null, updated_at:'' },
]

export function CurrentlyLearningSection() {
  const { data: items = [] } = useQuery<LearningItem[]>({
    queryKey: ['learning', 'active'],
    queryFn: async () => {
      const { data } = await learningApi.list(true)
      return data.results ?? data
    },
    refetchInterval: 60_000, // refresh every minute
  })

  const display = items.length > 0 ? items : FALLBACK
  const active  = display.filter(i => i.is_active)
  const done    = display.filter(i => !i.is_active)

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
          <span className="h-px w-10 bg-blue-400" />
          <span className="font-mono text-xs uppercase tracking-widest text-blue-400">Always Evolving</span>
          {/* Live indicator */}
          <div className="flex items-center gap-1.5 ml-2">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            <span className="font-mono text-[10px] text-blue-400/60 uppercase tracking-wider">Live</span>
          </div>
        </div>
        <h2 className="font-display text-6xl md:text-7xl leading-none tracking-wide">
          CURRENTLY
          <br />
          <span style={{ WebkitTextStroke: '1px rgba(96,165,250,0.4)', color: 'transparent' }}>
            LEARNING
          </span>
        </h2>
      </motion.div>

      {/* Active learning grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        {active.map((item, i) => {
          const color = SOURCE_COLORS[item.source] ?? '#ffffff40'
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className="group glass border border-white/5 hover:border-blue-500/20 p-5 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{item.emoji}</span>
                  <div className="flex items-center gap-1.5 glass border border-white/5 px-2 py-1">
                    {SOURCE_ICONS[item.source]}
                    <span className="font-mono text-[9px] uppercase tracking-wider text-white/30">
                      {item.source}
                    </span>
                  </div>
                </div>
                {item.url && (
                  <a href={item.url} target="_blank" rel="noopener noreferrer"
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-white/30 hover:text-blue-400">
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>

              <h3 className="font-mono text-sm text-white mb-4 leading-snug">{item.title}</h3>

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="font-mono text-[10px] text-white/25 uppercase tracking-wider">Progress</span>
                  <span className="font-mono text-[10px]" style={{ color }}>{item.progress}%</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${item.progress}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: i * 0.07 + 0.3 }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${color}99, ${color})` }}
                  />
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Completed section */}
      {done.length > 0 && (
        <div className="border-t border-white/5 pt-8">
          <div className="font-mono text-[10px] uppercase tracking-widest text-white/20 mb-4">
            Recently Completed
          </div>
          <div className="flex flex-wrap gap-2">
            {done.map(item => (
              <div key={item.id}
                className="flex items-center gap-2 glass border border-white/5 px-3 py-2">
                <span>{item.emoji}</span>
                <span className="font-mono text-xs text-white/30 line-through">{item.title}</span>
                <span className="font-mono text-[9px] text-emerald-400">✓</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
