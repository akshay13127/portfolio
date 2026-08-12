import { motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { tagsApi } from '@/lib/api'
import type { Tag } from '@/types'

const STATUSES = [
  { value:'',         label:'All' },
  { value:'live',     label:'Live' },
  { value:'wip',      label:'WIP' },
  { value:'archived', label:'Archived' },
]

interface Props {
  search: string;       onSearch: (v:string) => void
  activeTag: string;    onTag:    (v:string) => void
  activeStatus: string; onStatus: (v:string) => void
}

export function ProjectFilters({ search, onSearch, activeTag, onTag, activeStatus, onStatus }: Props) {
  const { data: tags = [] } = useQuery<Tag[]>({
    queryKey: ['tags'],
    queryFn:  async () => {
      const { data } = await tagsApi.list()
      return data.results ?? data
    },
  })

  return (
    <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
      className="space-y-4 mb-10">
      <div className="relative">
        <Search size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
        <input type="text" value={search} onChange={e => onSearch(e.target.value)}
          placeholder="Search projects..."
          className="w-full glass border border-white/5 focus:border-neon-red/30
                     pl-10 pr-10 py-3 font-mono text-sm text-white/70
                     placeholder-white/20 outline-none transition-all bg-transparent" />
        {search && (
          <button onClick={() => onSearch('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
            <X size={13} />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUSES.map(({ value, label }) => (
          <button key={value} onClick={() => onStatus(value)}
            className={`font-mono text-[11px] uppercase tracking-widest px-4 py-1.5 border transition-all ${
              activeStatus === value
                ? 'border-neon-red text-neon-red bg-red-500/10'
                : 'border-white/5 text-white/30 hover:border-white/20 hover:text-white/60'
            }`}>
            {label}
          </button>
        ))}
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button onClick={() => onTag('')}
            className={`tag-chip transition-all ${!activeTag ? 'tag-chip-red' : 'tag-chip-navy opacity-50 hover:opacity-100'}`}>
            All
          </button>
          {tags.map(tag => (
            <button key={tag.id} onClick={() => onTag(activeTag===tag.name ? '' : tag.name)}
              className={`tag-chip transition-all ${activeTag===tag.name ? 'tag-chip-yellow' : 'tag-chip-navy opacity-50 hover:opacity-100'}`}>
              {tag.name}
            </button>
          ))}
        </div>
      )}
    </motion.div>
  )
}
