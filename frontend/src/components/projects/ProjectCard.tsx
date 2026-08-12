import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ExternalLink, Github, Eye, Zap } from 'lucide-react'
import { AnimatePresence } from 'framer-motion'
import { ArchitectureModal } from '@/components/features/ArchitectureModal'
import { useAuthStore } from '@/store/auth'
import type { Project } from '@/types'

const STATUS = {
  live:     { text: 'text-emerald-400', bg: 'bg-emerald-400/10', dot: '#34d399' },
  wip:      { text: 'text-neon-yellow',  bg: 'bg-yellow-400/10',  dot: '#FFBE0B' },
  archived: { text: 'text-white/30',     bg: 'bg-white/5',        dot: 'rgba(255,255,255,0.2)' },
}

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [tilt,  setTilt]  = useState({ x: 0, y: 0 })
  const [shine, setShine] = useState({ x: 50, y: 50 })
  const [hov,   setHov]   = useState(false)
  const [archOpen, setArchOpen] = useState(false)

  const { user } = useAuthStore()
  const st = STATUS[project.status]

  const onMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return
    const r = cardRef.current.getBoundingClientRect()
    const nx = (e.clientY - r.top)  / r.height
    const ny = (e.clientX - r.left) / r.width
    setTilt({ x: (nx - 0.5) * 14, y: (ny - 0.5) * -14 })
    setShine({ x: ny * 100, y: nx * 100 })
  }

  return (
    <>
      {/* Architecture modal — rendered at root level, outside the card */}
      <AnimatePresence>
        {archOpen && (
          <ArchitectureModal
            project={project}
            onClose={() => setArchOpen(false)}
            isOwner={!!user?.is_owner}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          ref={cardRef}
          onMouseMove={onMove}
          onMouseEnter={() => setHov(true)}
          onMouseLeave={() => { setTilt({ x: 0, y: 0 }); setHov(false) }}
          style={{
            transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transition: hov ? 'none' : 'transform 0.6s ease',
          }}
          className="group relative glass border border-white/5 overflow-hidden"
        >
          {/* Shine overlay */}
          {hov && (
            <div
              className="absolute inset-0 pointer-events-none z-10 opacity-25"
              style={{
                background: `radial-gradient(circle at ${shine.x}% ${shine.y}%, rgba(255,190,11,0.18) 0%, transparent 60%)`,
              }}
            />
          )}
          {hov && <div className="scanline z-20" />}

          {/* Cover image */}
          <div className="relative h-44 overflow-hidden bg-dark-card">
            {project.cover_image ? (
              <motion.img
                src={project.cover_image}
                alt={project.title}
                className="w-full h-full object-cover"
                animate={{ scale: hov ? 1.06 : 1 }}
                transition={{ duration: 0.5 }}
              />
            ) : (
              <div className="w-full h-full bg-grid flex items-center justify-center">
                <span className="font-display text-7xl text-white/5 select-none">
                  {project.title[0]}
                </span>
              </div>
            )}

            {/* Status badge */}
            <div className={`absolute top-3 left-3 flex items-center gap-1.5 ${st.bg} px-2.5 py-1`}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: st.dot }} />
              <span className={`font-mono text-[10px] uppercase tracking-wider ${st.text}`}>
                {project.status}
              </span>
            </div>

            {/* Featured badge */}
            {project.featured && (
              <div className="absolute top-3 right-3 glass-red px-2 py-1">
                <Zap size={10} className="text-neon-red" />
              </div>
            )}
          </div>

          {/* Card body */}
          <div className="p-5">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-display text-xl tracking-wide text-white group-hover:text-neon-yellow transition-colors">
                {project.title}
              </h3>
              <div className="flex items-center gap-1 text-white/25 shrink-0">
                <Eye size={10} />
                <span className="font-mono text-[10px]">{project.views}</span>
              </div>
            </div>

            <p className="text-sm text-white/40 mb-4 line-clamp-2 leading-relaxed">
              {project.short_desc}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {project.tags.slice(0, 4).map(t => (
                <span key={t.id} className="tag-chip tag-chip-red">{t.name}</span>
              ))}
            </div>

            {/* Action row */}
            <div className="flex items-center gap-2">
              {/* View Case */}
              <Link
                to={`/projects/${project.slug}`}
                className="flex-1 text-center font-mono text-xs uppercase tracking-wider py-2
                           border border-red-500/20 text-neon-red hover:bg-red-500/10 transition-all"
              >
                View Case
              </Link>

              {/* Architecture button */}
              <button
                onClick={e => { e.preventDefault(); e.stopPropagation(); setArchOpen(true) }}
                title="View System Architecture"
                className="p-2 border border-yellow-500/20 text-neon-yellow
                           hover:bg-yellow-500/10 transition-all"
              >
                {/* Grid/whiteboard icon */}
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7"/>
                  <rect x="14" y="3" width="7" height="7"/>
                  <rect x="3" y="14" width="7" height="7"/>
                  <path d="M17.5 14h.01M14 17.5h.01M21 17.5h.01M17.5 21h.01M17.5 17.5h.01"/>
                </svg>
              </button>

              {/* Demo link */}
              {project.demo_url && (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 border border-white/5 text-white/40 hover:text-neon-yellow hover:border-yellow-500/30 transition-all"
                >
                  <ExternalLink size={13} />
                </a>
              )}

              {/* GitHub link */}
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 border border-white/5 text-white/40 hover:text-white hover:border-white/20 transition-all"
                >
                  <Github size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </>
  )
}