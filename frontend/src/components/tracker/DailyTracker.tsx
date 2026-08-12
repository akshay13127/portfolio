import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Circle, Clock, Code2, Server, Brain, Container } from 'lucide-react'
import { trackerApi } from '@/lib/api'
import type { DailyProject } from '@/types'

const DOMAIN = {
  backend:  { color:'#00e5ff', Icon:Server,    label:'Backend'  },
  frontend: { color:'#FF2D20', Icon:Code2,     label:'Frontend' },
  devops:   { color:'#a8ff78', Icon:Container, label:'DevOps'   },
  ai:       { color:'#FFBE0B', Icon:Brain,     label:'AI/ML'    },
}
const STATUS_CYCLE = ['planned','in_progress','done','skipped'] as const
const STATUS_STYLE = {
  planned:     { Icon:Circle,       cls:'text-white/25'     },
  in_progress: { Icon:Clock,        cls:'text-neon-yellow'  },
  done:        { Icon:CheckCircle2, cls:'text-emerald-400'  },
  skipped:     { Icon:Circle,       cls:'text-red-400/50'   },
}

export function DailyTracker() {
  const qc = useQueryClient()
  const [week, setWeek] = useState(0)

  const { data: items = [] } = useQuery<DailyProject[]>({
    queryKey: ['tracker'],
    queryFn:  async () => { const { data } = await trackerApi.list(); return data.results ?? data },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id:number; status:string }) =>
      trackerApi.update(id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey:['tracker'] }),
  })

  const cycleStatus = (item: DailyProject) => {
    const idx  = STATUS_CYCLE.indexOf(item.status)
    const next = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length]
    updateMutation.mutate({ id:item.id, status:next })
  }

  const weekItems = items.filter(i => {
    const d = i.day_number
    return d > week*7 && d <= (week+1)*7
  })

  const done  = items.filter(i => i.status === 'done').length
  const inProg = items.filter(i => i.status === 'in_progress').length
  const hours  = items.reduce((s, i) => s + Number(i.hours_spent || 0), 0)

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label:'Completed',   value:done,   cls:'text-emerald-400' },
          { label:'In Progress', value:inProg, cls:'text-neon-yellow' },
          { label:'Hours',       value:`${hours}h`, cls:'text-neon-red' },
        ].map(({ label, value, cls }) => (
          <div key={label} className="glass border border-white/5 p-4 text-center">
            <div className={`font-display text-3xl ${cls}`}>{value}</div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-white/25 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Week tabs */}
      <div className="flex gap-2">
        {[0,1,2,3].map(w => (
          <button key={w} onClick={() => setWeek(w)}
            className={`font-mono text-xs uppercase tracking-wider px-4 py-2 border transition-all ${
              week===w ? 'border-neon-red text-neon-red bg-red-500/10' : 'border-white/5 text-white/30 hover:border-white/20'
            }`}>
            Week {w+1}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {weekItems.length === 0 && (
          <p className="col-span-full font-mono text-xs text-white/20 py-8 text-center">
            No tracker data for this week. Run <code className="text-neon-yellow">python manage.py seed_tracker</code> on the backend.
          </p>
        )}
        {weekItems.map((item, i) => {
          const dom  = DOMAIN[item.domain]
          const st   = STATUS_STYLE[item.status]
          const StatusIcon = st.Icon

          return (
            <motion.div key={item.id}
              initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
              transition={{ delay:i*0.05 }}
              className="glass border border-white/5 overflow-hidden"
              style={{ borderTopColor:dom.color, borderTopWidth:2 }}>
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color:dom.color }}>
                    Day {item.day_number} · {dom.label}
                  </span>
                  <button onClick={() => cycleStatus(item)} className={st.cls}>
                    <StatusIcon size={14} />
                  </button>
                </div>
                <div className="font-display text-base tracking-wide text-white mb-1">{item.title}</div>
                <div className="font-body text-xs text-white/30 mb-3 line-clamp-2">{item.concept}</div>
                <div className="flex flex-wrap gap-1">
                  {item.stack.map(s => (
                    <span key={s} className="font-mono text-[9px] px-2 py-0.5 bg-white/4 border border-white/5 text-white/30">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
