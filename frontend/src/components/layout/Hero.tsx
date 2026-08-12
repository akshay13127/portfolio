import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, Code2, Server, Brain, Container } from 'lucide-react'

const SKILLS = ['Python','Django','React','TypeScript','AWS','Docker','Kubernetes',
                'Node.js','PostgreSQL','FastAPI','Redis','Kafka']

export function Hero() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start','end start'] })
  const y       = useTransform(scrollYProgress, [0,1], ['0%','30%'])
  const opacity = useTransform(scrollYProgress, [0,0.7], [1,0])

  const ICONS = [
    { Icon: Code2,     style: { top:'20%',  left:'8%'  }, color:'#FF2D20', delay:0   },
    { Icon: Server,    style: { top:'30%',  right:'10%'}, color:'#FFBE0B', delay:0.5 },
    { Icon: Brain,     style: { bottom:'35%',left:'6%' }, color:'#7eb3ff', delay:1   },
    { Icon: Container, style: { bottom:'30%',right:'8%'}, color:'#34d399', delay:1.5 },
  ]

  return (
    <section ref={ref} className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-50" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,rgba(255,45,32,0.07)_0%,transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(255,190,11,0.04)_0%,transparent_60%)]" />

      {ICONS.map(({ Icon, style, color, delay }, i) => (
        <motion.div key={i} style={style as React.CSSProperties}
          className="absolute hidden lg:flex items-center justify-center w-12 h-12 glass border border-white/5"
          animate={{ y:[-8,8,-8] }}
          transition={{ duration:4+i, repeat:Infinity, ease:'easeInOut', delay }}>
          <Icon size={18} style={{ color }} />
        </motion.div>
      ))}

      <motion.div style={{ y, opacity }} className="relative z-10 text-center px-6 max-w-5xl mx-auto">
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
          className="flex items-center justify-center gap-3 mb-8">
          <span className="h-px w-12 bg-neon-red" />
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-neon-red">Full Stack Engineer</span>
          <span className="h-px w-12 bg-neon-red" />
        </motion.div>

        <div className="overflow-hidden mb-3">
          <motion.h1 initial={{ y:120, opacity:0 }} animate={{ y:0, opacity:1 }}
            transition={{ duration:0.8, delay:0.1, ease:[0.22,1,0.36,1] }}
            className="font-display text-[clamp(4rem,14vw,10rem)] leading-none tracking-wide text-white">
            AKSHAYA
          </motion.h1>
        </div>
        <div className="overflow-hidden mb-6">
          <motion.h1 initial={{ y:120, opacity:0 }} animate={{ y:0, opacity:1 }}
            transition={{ duration:0.8, delay:0.2, ease:[0.22,1,0.36,1] }}
            className="font-display text-[clamp(4rem,14vw,10rem)] leading-none tracking-wide"
            style={{ WebkitTextStroke:'1px rgba(255,45,32,0.35)', color:'transparent' }}>
            WANKHADE
          </motion.h1>
        </div>

        <motion.p initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
          transition={{ delay:0.4 }}
          className="font-body text-base md:text-lg text-white/40 max-w-xl mx-auto mb-10 leading-relaxed">
          Building scalable cloud-native systems with Python, Django &amp; React.
          4+ years crafting microservices, APIs, and UIs that perform.
        </motion.p>

        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
          transition={{ delay:0.5 }}
          className="flex flex-wrap gap-4 justify-center mb-16">
          <a href="/projects"
            className="font-mono text-xs uppercase tracking-widest px-8 py-3.5 bg-neon-red text-white hover:bg-red-600 transition-all">
            View Projects
          </a>
          <a href="mailto:akshayawankhade0@gmail.com"
            className="font-mono text-xs uppercase tracking-widest px-8 py-3.5 glass border border-white/10 text-white/60 hover:text-white hover:border-white/20 transition-all">
            Get In Touch
          </a>
        </motion.div>

        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.7 }}
          className="border-y border-white/5 py-3 overflow-hidden">
          <div className="ticker-wrap">
            <div className="ticker-inner">
              {[...SKILLS,...SKILLS].map((s,i) => (
                <span key={i} className="inline-flex items-center gap-4 mx-5">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-white/20">{s}</span>
                  <span className="text-neon-red/30 text-xs">◆</span>
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        animate={{ y:[0,6,0] }} transition={{ repeat:Infinity, duration:2 }}>
        <span className="font-mono text-[10px] uppercase tracking-widest text-white/20">Scroll</span>
        <ArrowDown size={14} className="text-white/20" />
      </motion.div>
    </section>
  )
}
