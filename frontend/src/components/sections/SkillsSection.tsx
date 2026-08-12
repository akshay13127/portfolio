import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { skillsApi } from '@/lib/api'
import type { Skill } from '@/types'

const CATEGORY_LABELS: Record<string, string> = {
  language:  'Languages',
  framework: 'Frameworks',
  cloud:     'Cloud & DevOps',
  database:  'Databases',
  tool:      'Tools',
  other:     'Other',
}

const CATEGORY_COLORS: Record<string, string> = {
  language:  'var(--red)',
  framework: '#FFBE0B',
  cloud:     '#34d399',
  database:  '#7eb3ff',
  tool:      '#c084fc',
  other:     '#fb923c',
}

// Fallback data shown before any skills are added in admin
const FALLBACK_SKILLS: Omit<Skill, 'id' | 'icon_url' | 'order'>[] = [
  { name: 'Python',      category: 'language',  level: 95 },
  { name: 'JavaScript',  category: 'language',  level: 88 },
  { name: 'TypeScript',  category: 'language',  level: 82 },
  { name: 'SQL',         category: 'language',  level: 85 },
  { name: 'Django',      category: 'framework', level: 92 },
  { name: 'React.js',    category: 'framework', level: 87 },
  { name: 'FastAPI',     category: 'framework', level: 80 },
  { name: 'Node.js',     category: 'framework', level: 75 },
  { name: 'AWS',         category: 'cloud',     level: 78 },
  { name: 'Docker',      category: 'cloud',     level: 82 },
  { name: 'Kubernetes',  category: 'cloud',     level: 70 },
  { name: 'PostgreSQL',  category: 'database',  level: 88 },
  { name: 'Redis',       category: 'database',  level: 80 },
  { name: 'MongoDB',     category: 'database',  level: 72 },
  { name: 'Git',         category: 'tool',      level: 92 },
  { name: 'Kafka',       category: 'tool',      level: 68 },
]

export function SkillsSection() {
  const { data: skills = [] } = useQuery<Skill[]>({
    queryKey: ['skills'],
    queryFn: async () => {
      const { data } = await skillsApi.list()
      return data.results ?? data
    },
  })

  const displaySkills = skills.length > 0 ? skills : FALLBACK_SKILLS as Skill[]

  const grouped = displaySkills.reduce<Record<string, Skill[]>>((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = []
    acc[skill.category].push(skill)
    return acc
  }, {})

  const categoryOrder = ['language', 'framework', 'cloud', 'database', 'tool', 'other']
  const orderedGroups = categoryOrder.filter(c => grouped[c])

  return (
    <section className="py-24 px-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="flex items-end justify-between mb-16"
      >
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-10 bg-neon-red" />
            <span className="font-mono text-xs uppercase tracking-widest text-neon-red">Expertise</span>
          </div>
          <h2 className="font-display text-6xl md:text-7xl leading-none tracking-wide text-white">
            MY<br />
            <span style={{ WebkitTextStroke: '1px rgba(255,45,32,0.35)', color: 'transparent' }}>
              SKILLS
            </span>
          </h2>
        </div>
        <div className="hidden md:block font-mono text-xs text-white/20 text-right">
          <div className="text-3xl font-display text-white/10">{displaySkills.length}</div>
          <div className="uppercase tracking-wider">Technologies</div>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {orderedGroups.map((category, gi) => {
          const color = CATEGORY_COLORS[category]
          return (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: gi * 0.08 }}
              className="glass border border-white/5 p-6"
            >
              {/* Category header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-2 h-8 rounded-sm" style={{ background: color }} />
                <span className="font-display text-lg tracking-wide text-white">
                  {CATEGORY_LABELS[category]}
                </span>
                <span className="ml-auto font-mono text-xs text-white/20">
                  {grouped[category].length}
                </span>
              </div>

              {/* Skills list */}
              <div className="space-y-4">
                {grouped[category].map((skill, si) => (
                  <div key={skill.name ?? si}>
                    <div className="flex justify-between mb-1.5">
                      <span className="font-mono text-xs text-white/60">{skill.name}</span>
                      <span className="font-mono text-xs" style={{ color }}>{skill.level}%</span>
                    </div>
                    <div className="h-[3px] bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${skill.level}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.9, delay: si * 0.07, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${color}, ${color}88)` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
