import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { Briefcase, GraduationCap, MapPin, ChevronDown } from 'lucide-react'
import { experienceApi } from '@/lib/api'
import type { Experience } from '@/types'

// Fallback data before anything is added in admin
const FALLBACK_WORK: Experience[] = [
  {
    id: 1, type: 'work', order: 0,
    role: 'Software Engineer',
    company: 'Melorra Pvt. Ltd.',
    location: 'Bangalore, India',
    start_date: 'May 2022', end_date: 'Aug 2024',
    description: 'Designed and maintained microservices using Node.js for Catalog, Payments, and Jewel Pack Automation. Integrated payment gateways increasing checkout efficiency by 30%. Worked with AWS (S3, Lambda, CloudWatch).',
  },
  {
    id: 2, type: 'work', order: 1,
    role: 'Software Developer',
    company: 'Dollop Infotech Pvt. Ltd.',
    location: 'Indore, India',
    start_date: 'Jul 2021', end_date: 'May 2022',
    description: 'Developed backend systems and REST APIs for Django applications. Refactored core modules using Git workflows. Strengthened data flows using PostgreSQL and SQLAlchemy ORM.',
  },
  {
    id: 3, type: 'work', order: 2,
    role: 'Junior Software Developer',
    company: 'Cyber Infrastructure Pvt. Ltd.',
    location: 'Indore, India',
    start_date: '2020', end_date: 'May 2021',
    description: 'Built and maintained B2B hospital management systems using Django, Vue.js, and PostgreSQL. Designed secure authentication workflows.',
  },
]

const FALLBACK_EDU: Experience[] = [
  {
    id: 4, type: 'education', order: 0,
    role: 'Master of Science — Information Science',
    company: 'Indiana Institute of Technology',
    location: 'Fort Wayne, IN',
    start_date: '2024', end_date: '',
    description: 'Expected May 2026. Focusing on cloud systems, data engineering, and software architecture.',
  },
  {
    id: 5, type: 'education', order: 1,
    role: 'Master of Computer Applications (Dual Degree)',
    company: 'Institute of Professional Studies (IPS)',
    location: 'India',
    start_date: '2018', end_date: '2020',
    description: 'GPA: 7.8. Focused on software engineering, algorithms, and system design.',
  },
]

export function ExperienceSection() {
  const [activeTab, setActiveTab] = useState<'work' | 'education'>('work')
  const [expanded, setExpanded] = useState<number | null>(null)

  const { data: workItems = [] } = useQuery<Experience[]>({
    queryKey: ['experiences', 'work'],
    queryFn: async () => {
      const { data } = await experienceApi.list('work')
      return data.results ?? data
    },
  })
  const { data: eduItems = [] } = useQuery<Experience[]>({
    queryKey: ['experiences', 'education'],
    queryFn: async () => {
      const { data } = await experienceApi.list('education')
      return data.results ?? data
    },
  })

  const displayWork = workItems.length > 0 ? workItems : FALLBACK_WORK
  const displayEdu  = eduItems.length  > 0 ? eduItems  : FALLBACK_EDU
  const items = activeTab === 'work' ? displayWork : displayEdu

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
          <span className="font-mono text-xs uppercase tracking-widest text-neon-red">My Journey</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end gap-6 justify-between">
          <h2 className="font-display text-6xl md:text-7xl leading-none tracking-wide">
            WORK &amp;
            <br />
            <span style={{ WebkitTextStroke: '1px rgba(255,45,32,0.35)', color: 'transparent' }}>
              EDUCATION
            </span>
          </h2>
          {/* Tab switcher */}
          <div className="flex gap-1 self-start md:self-auto">
            {(['work', 'education'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-5 py-2.5 border transition-all ${
                  activeTab === tab
                    ? 'border-neon-red text-neon-red bg-red-500/10'
                    : 'border-white/5 text-white/30 hover:border-white/20'
                }`}
              >
                {tab === 'work'
                  ? <Briefcase size={12} />
                  : <GraduationCap size={12} />
                }
                {tab}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-6 md:left-8 top-0 bottom-0 w-px bg-white/5" />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {items.map((item, i) => {
              const isOpen = expanded === item.id
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="relative pl-16 md:pl-20"
                >
                  {/* Timeline dot */}
                  <div className={`absolute left-4 md:left-6 top-5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    isOpen ? 'border-neon-red bg-red-500/20' : 'border-white/20 bg-dark-base'
                  }`}>
                    <div className={`w-2 h-2 rounded-full transition-colors ${isOpen ? 'bg-neon-red' : 'bg-white/20'}`} />
                  </div>

                  <button
                    onClick={() => setExpanded(isOpen ? null : item.id)}
                    className="w-full text-left glass border border-white/5 hover:border-white/10 p-5 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-neon-red px-2 py-0.5 bg-red-500/10 border border-red-500/20">
                            {item.start_date} — {item.end_date || 'Present'}
                          </span>
                          {item.location && (
                            <span className="flex items-center gap-1 font-mono text-[10px] text-white/25">
                              <MapPin size={9} /> {item.location}
                            </span>
                          )}
                        </div>
                        <div className="font-display text-lg md:text-xl tracking-wide text-white group-hover:text-neon-yellow transition-colors">
                          {item.role}
                        </div>
                        <div className="font-mono text-xs text-white/40 mt-0.5">{item.company}</div>
                      </div>
                      <ChevronDown
                        size={16}
                        className={`shrink-0 text-white/25 transition-transform mt-1 ${isOpen ? 'rotate-180 text-neon-red' : ''}`}
                      />
                    </div>

                    <AnimatePresence>
                      {isOpen && item.description && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <p className="mt-4 pt-4 border-t border-white/5 text-sm text-white/40 leading-relaxed">
                            {item.description}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                </motion.div>
              )
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
