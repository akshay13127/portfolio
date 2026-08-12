// ─────────────────────────────────────────────────────────────────────────────
// HomePage.tsx
// ─────────────────────────────────────────────────────────────────────────────
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Zap } from 'lucide-react'
import { Hero }                  from '@/components/layout/Hero'
import { ProjectCard }           from '@/components/projects/ProjectCard'
import { AboutSection }          from '@/components/sections/AboutSection'
import { SkillsSection }         from '@/components/sections/SkillsSection'
import { ExperienceSection }     from '@/components/sections/ExperienceSection'
import { TestimonialsSection }   from '@/components/sections/TestimonialsSection'
import { PhotoGallerySection }   from '@/components/sections/PhotoGallerySection'
import { ContactSection }        from '@/components/sections/ContactSection'
import { FailedProjectsSection }  from '@/components/features/FailedProjectsSection'
import { CurrentlyLearningSection } from '@/components/features/CurrentlyLearningSection'
import { GuestbookSection }       from '@/components/features/GuestbookSection'
import { DayTimelineSection }     from '@/components/features/DayTimelineSection'
import { DayInLifeSection }      from '@/components/sections/DayInLifeSection'
import { projectsApi }           from '@/lib/api'
import type { Project }          from '@/types'

export function HomePage() {
  const { data } = useQuery<Project[]>({
    queryKey: ['projects','featured'],
    queryFn: async () => {
      const { data } = await projectsApi.list({ featured:'true', ordering:'-created_at' })
      return data.results ?? data
    },
  })

  return (
    <div id="top" className="pb-16">
      <Hero />

      {/* Stats strip */}
      <motion.div initial={{ opacity:0 }} whileInView={{ opacity:1 }} viewport={{ once:true }}
        className="border-y border-white/5 bg-dark-surface/50">
        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { num:'4+',  label:'Years Experience' },
            { num:'3',   label:'Companies' },
            { num:'30%', label:'Checkout Boost' },
            { num:'10+', label:'Technologies' },
          ].map(({ num, label }) => (
            <div key={label} className="text-center">
              <div className="font-display text-4xl text-gradient-red">{num}</div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-white/30 mt-1">{label}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* About */}
      <AboutSection />

      {/* Divider */}
      <div className="border-t border-white/5" />

      {/* Skills */}
      <SkillsSection />

      {/* Divider */}
      <div className="border-t border-white/5" />

      {/* Featured projects */}
      <div className="max-w-7xl mx-auto px-6 py-24">
        <motion.div initial={{ opacity:0, y:30 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
          className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <Zap size={18} className="text-neon-red" />
            <h2 className="font-display text-4xl tracking-wide">Featured Work</h2>
          </div>
          <Link to="/projects"
            className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-white/30 hover:text-neon-red transition-colors">
            All Projects <ArrowRight size={13} />
          </Link>
        </motion.div>

        {data && data.length > 0
          ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.slice(0,6).map((p,i) => <ProjectCard key={p.id} project={p} index={i} />)}
            </div>
          : <div className="text-center py-20 text-white/20 font-mono text-sm">
              No featured projects yet — add some in the Admin panel.
            </div>
        }
      </div>

      {/* Divider */}
      <div className="border-t border-white/5" />

      {/* Currently Learning */}
      <CurrentlyLearningSection />

      {/* Divider */}
      <div className="border-t border-white/5" />

      {/* Experience timeline */}
      <ExperienceSection />

      {/* Divider */}
      <div className="border-t border-white/5" />

      {/* Day in My Life */}
      <DayInLifeSection />

      {/* Divider */}
      <div className="border-t border-white/5" />

      {/* Day in My Life */}
      <DayTimelineSection />

      {/* Divider */}
      <div className="border-t border-white/5" />

      {/* Failed Projects */}
      <FailedProjectsSection />

      {/* Divider */}
      <div className="border-t border-white/5" />

      {/* Photo gallery */}
      <PhotoGallerySection />

      {/* Divider */}
      <div className="border-t border-white/5" />

      {/* Testimonials */}
      <TestimonialsSection />
      
      {/* Divider */}
      <div className="border-t border-white/5" />

      {/* Guestbook */}
      <GuestbookSection />

      

      {/* Divider */}
      {/* <div className="border-t border-white/5" /> */}

      {/* Currently Learning */}
      {/* <CurrentlyLearningSection /> */}

      {/* Divider */}
      {/* <div className="border-t border-white/5" /> */}

      {/* Failed Projects
      <FailedProjectsSection /> */}

      {/* Divider */}
      {/* <div className="border-t border-white/5" /> */}

      {/* Guestbook */}
      {/* <GuestbookSection /> */}

      {/* Divider */}
      <div className="border-t border-white/5" />

      {/* Contact */}
      <ContactSection />
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// ProjectsPage.tsx
// ─────────────────────────────────────────────────────────────────────────────
import { useState } from 'react'
import { ProjectFilters } from '@/components/projects/ProjectFilters'

export function ProjectsPage() {
  const [search, setSearch]             = useState('')
  const [activeTag, setActiveTag]       = useState('')
  const [activeStatus, setActiveStatus] = useState('')

  const { data, isLoading } = useQuery<Project[]>({
    queryKey: ['projects', search, activeTag, activeStatus],
    queryFn: async () => {
      const params: Record<string,string> = { ordering:'-created_at' }
      if (search)       params.search = search
      if (activeTag)    params.tag    = activeTag
      if (activeStatus) params.status = activeStatus
      const { data } = await projectsApi.list(params)
      return data.results ?? data
    },
    staleTime: 10_000,
  })

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} className="mb-12">
        <div className="flex items-center gap-3 mb-3">
          <span className="h-px w-10 bg-neon-red" />
          <span className="font-mono text-xs uppercase tracking-widest text-neon-red">Portfolio</span>
        </div>
        <h1 className="font-display text-[clamp(3rem,8vw,7rem)] leading-none tracking-wide text-white">
          ALL<br />
          <span style={{ WebkitTextStroke:'1px rgba(255,45,32,0.35)', color:'transparent' }}>PROJECTS</span>
        </h1>
      </motion.div>

      <ProjectFilters search={search} onSearch={setSearch}
        activeTag={activeTag} onTag={setActiveTag}
        activeStatus={activeStatus} onStatus={setActiveStatus} />

      {isLoading
        ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_,i) => <div key={i} className="h-80 glass animate-pulse border border-white/3" />)}
          </div>
        : data && data.length > 0
          ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.map((p,i) => <ProjectCard key={p.id} project={p} index={i} />)}
            </div>
          : <div className="text-center py-32">
              <div className="font-display text-8xl text-white/5">EMPTY</div>
              <p className="font-mono text-sm text-white/20">No projects match your filters.</p>
            </div>
      }
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// ProjectDetailPage.tsx
// ─────────────────────────────────────────────────────────────────────────────
import { useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { ArrowLeft, ExternalLink, Github, Eye, Calendar } from 'lucide-react'

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug:string }>()

  const { data: project, isLoading } = useQuery<Project>({
    queryKey: ['project', slug],
    queryFn: async () => { const { data } = await projectsApi.get(slug!); return data },
    enabled: !!slug,
  })

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-neon-red border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!project) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="font-display text-9xl text-white/5">404</div>
        <Link to="/projects" className="font-mono text-xs text-neon-red">← Back</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen pt-24 pb-24">
      {project.cover_image && (
        <div className="relative h-[40vh] overflow-hidden">
          <img src={project.cover_image} alt={project.title} className="w-full h-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-b from-dark-base/10 to-dark-base" />
        </div>
      )}
      <div className="max-w-4xl mx-auto px-6 py-10">
        <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}>
          <Link to="/projects"
            className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-white/30 hover:text-neon-red transition-colors mb-10">
            <ArrowLeft size={12} /> All Projects
          </Link>
        </motion.div>
        <motion.div initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}>
          <div className="flex flex-wrap gap-2 mb-4">
            {project.tags.map(t => <span key={t.id} className="tag-chip tag-chip-red">{t.name}</span>)}
          </div>
          <h1 className="font-display text-[clamp(2.5rem,7vw,5rem)] leading-none tracking-wide mb-4">
            {project.title}
          </h1>
          <p className="text-lg text-white/40 mb-6 max-w-2xl">{project.short_desc}</p>
          <div className="flex flex-wrap gap-6 mb-10 font-mono text-xs text-white/25">
            <span className="flex items-center gap-1.5"><Eye size={11}/>{project.views} views</span>
            <span className="flex items-center gap-1.5">
              <Calendar size={11}/>
              {new Date(project.created_at).toLocaleDateString('en-US',{year:'numeric',month:'long'})}
            </span>
            <span className="uppercase tracking-wider">{project.status}</span>
          </div>
          <div className="flex gap-3 mb-12">
            {project.demo_url && (
              <a href={project.demo_url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-5 py-2.5 bg-neon-red text-white hover:bg-red-600 transition-all">
                <ExternalLink size={12}/> Live Demo
              </a>
            )}
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-5 py-2.5 glass border border-white/10 text-white/60 hover:text-white transition-all">
                <Github size={12}/> Source
              </a>
            )}
          </div>
        </motion.div>
        {project.content && (
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
            className="prose prose-invert prose-sm max-w-none
              prose-headings:font-display prose-headings:tracking-wide
              prose-a:text-neon-red prose-a:no-underline
              prose-code:text-neon-yellow prose-code:font-mono
              prose-pre:bg-dark-card prose-pre:border prose-pre:border-white/5">
            <ReactMarkdown>{project.content}</ReactMarkdown>
          </motion.div>
        )}
        {project.images.length > 0 && (
          <div className="mt-12 grid grid-cols-2 gap-4">
            {project.images.map(img => (
              <img key={img.id} src={img.image} alt={img.caption}
                className="w-full h-48 object-cover border border-white/5" />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// UpdatesPage.tsx
// ─────────────────────────────────────────────────────────────────────────────
import { updatesApi } from '@/lib/api'
import type { Update } from '@/types'

export function UpdatesPage() {
  const { data: updates = [], isLoading } = useQuery<Update[]>({
    queryKey: ['updates'],
    queryFn: async () => { const { data } = await updatesApi.list(); return data.results ?? data },
  })

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 max-w-3xl mx-auto">
      <motion.div initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} className="mb-12">
        <div className="flex items-center gap-3 mb-3">
          <span className="h-px w-10 bg-neon-red" />
          <span className="font-mono text-xs uppercase tracking-widest text-neon-red">Live Feed</span>
        </div>
        <h1 className="font-display text-[clamp(3rem,8vw,6rem)] leading-none tracking-wide">
          LATEST<br />
          <span style={{ WebkitTextStroke:'1px rgba(255,45,32,0.35)', color:'transparent' }}>UPDATES</span>
        </h1>
      </motion.div>
      {isLoading
        ? <div className="space-y-3">{[...Array(4)].map((_,i) => <div key={i} className="h-16 glass animate-pulse" />)}</div>
        : updates.length === 0
          ? <div className="text-center py-20"><div className="font-display text-7xl text-white/5">EMPTY</div></div>
          : <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-px bg-white/5" />
              <div className="space-y-3">
                {updates.map((u,i) => (
                  <motion.div key={u.id} initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
                    transition={{ delay:i*0.06 }} className="relative pl-16">
                    <div className="absolute left-0 w-12 h-12 flex items-center justify-center glass border border-white/5 text-xl">{u.emoji}</div>
                    <div className="glass border border-white/5 px-5 py-4 hover:border-white/10 transition-all">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm text-white/70">{u.message}</p>
                          {u.project_title && <span className="font-mono text-[10px] text-neon-yellow/60 mt-1 block">→ {u.project_title}</span>}
                        </div>
                        <span className="font-mono text-[10px] text-white/20 whitespace-nowrap shrink-0">
                          {new Date(u.created_at).toLocaleDateString('en-US',{month:'short',day:'numeric'})}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
      }
    </div>
  )
}
