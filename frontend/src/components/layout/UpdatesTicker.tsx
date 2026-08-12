import { useQuery } from '@tanstack/react-query'
import { updatesApi } from '@/lib/api'
import type { Update } from '@/types'

export function UpdatesTicker() {
  const { data } = useQuery<Update[]>({
    queryKey: ['updates'],
    queryFn:  async () => {
      const { data } = await updatesApi.list()
      return (data.results ?? data) as Update[]
    },
    staleTime: 60_000,
  })

  if (!data?.length) return null

  const items = [...data, ...data] // double for seamless loop

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 h-9 flex items-center
                    bg-dark-surface/90 backdrop-blur border-t border-white/5 overflow-hidden">
      <div className="shrink-0 h-full flex items-center px-4 border-r border-red-500/20">
        <span className="font-mono text-[10px] uppercase tracking-widest text-neon-red">LIVE</span>
      </div>
      <div className="ticker-wrap flex-1 h-full flex items-center">
        <div className="ticker-inner flex gap-10 whitespace-nowrap">
          {items.map((u, i) => (
            <span key={i} className="inline-flex items-center gap-2 font-mono text-[11px] text-white/35">
              <span>{u.emoji}</span>
              <span>{u.message}</span>
              {u.project_title && <span className="text-neon-yellow/60">· {u.project_title}</span>}
              <span className="text-white/15 mx-2">◆</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
