import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { MapPin, Mail, Github, Linkedin } from 'lucide-react'
import { photosApi } from '@/lib/api'
import type { Photo } from '@/types'

export function AboutSection() {
  const { data: photos = [] } = useQuery<Photo[]>({
    queryKey: ['photos', 'profile'],
    queryFn: async () => {
      const { data } = await photosApi.list('profile')
      return data.results ?? data
    },
  })

  const profilePhoto = photos[0]

  return (
    <section className="py-24 px-6 max-w-7xl mx-auto">
      <div className="grid lg:grid-cols-2 gap-16 items-center">

        {/* Left — Photo + floating cards */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative"
        >
          {/* Main photo frame */}
          <div className="relative w-full max-w-sm mx-auto">
            {/* Decorative border */}
            <div className="absolute -top-3 -left-3 w-full h-full border border-neon-red/30 rounded-sm" />
            <div className="absolute -bottom-3 -right-3 w-full h-full border border-neon-yellow/20 rounded-sm" />

            <div className="relative aspect-[3/4] overflow-hidden bg-dark-card border border-white/8">
              {profilePhoto ? (
                <img
                  src={profilePhoto.image}
                  alt="Akshaya Kumar"
                  className="w-full h-full object-cover"
                />
              ) : (
                /* Placeholder when no photo uploaded yet */
                <div className="w-full h-full bg-grid flex flex-col items-center justify-center gap-4">
                  <div className="w-24 h-24 rounded-full bg-dark-surface border border-white/10 flex items-center justify-center">
                    <span className="font-display text-4xl text-neon-red">AK</span>
                  </div>
                  <span className="font-mono text-xs text-white/20 uppercase tracking-wider">
                    Upload profile photo in admin
                  </span>
                </div>
              )}

              {/* Scan line overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-dark-base/60 via-transparent to-transparent" />
            </div>

            {/* Floating stat card — top right */}
            <motion.div
              animate={{ y: [-4, 4, -4] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -right-8 top-8 glass border border-white/8 px-4 py-3 min-w-[130px]"
            >
              <div className="font-display text-2xl text-neon-red">4+</div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-white/40">Years Exp</div>
            </motion.div>

            {/* Floating stat card — bottom left */}
            <motion.div
              animate={{ y: [4, -4, 4] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute -left-8 bottom-12 glass border border-white/8 px-4 py-3 min-w-[130px]"
            >
              <div className="font-display text-2xl text-neon-yellow">30+</div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-white/40">Technologies</div>
            </motion.div>

            {/* Available badge */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 glass border border-emerald-500/30 px-5 py-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">Available for work</span>
            </div>
          </div>
        </motion.div>

        {/* Right — Bio content */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="space-y-6"
        >
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-10 bg-neon-red" />
              <span className="font-mono text-xs uppercase tracking-widest text-neon-red">About Me</span>
            </div>
            <h2 className="font-display text-5xl md:text-6xl leading-none tracking-wide text-white mb-2">
              FULL STACK
            </h2>
            <h2 className="font-display text-5xl md:text-6xl leading-none tracking-wide"
              style={{ WebkitTextStroke: '1px rgba(255,45,32,0.4)', color: 'transparent' }}>
              ENGINEER
            </h2>
          </div>

          <p className="text-white/50 leading-relaxed text-[15px]">
            Hey, I'm <span className="text-white font-medium">Akshaya Kumar Wankhade</span> — a Full Stack Software Engineer
            with 4+ years building scalable, cloud-native applications. Currently finishing my
            M.S. in Information Science at Indiana Tech.
          </p>
          <p className="text-white/40 leading-relaxed text-[15px]">
            I specialize in Python, Django, React, and AWS — having shipped payment integrations,
            microservices, and hospital management systems across startups in India and the US.
            I build things that scale, stay reliable, and actually work.
          </p>

          {/* Contact links */}
          <div className="flex flex-wrap gap-3 pt-2">
            {[
              { icon: Mail, label: 'akshayawankhade0@gmail.com', href: 'mailto:akshayawankhade0@gmail.com' },
              { icon: MapPin, label: 'Fort Wayne, IN', href: '#' },
              { icon: Github, label: 'GitHub', href: 'https://github.com/akshayawankhade0' },
              { icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com/in/akshay-kumar-wankhade' },
            ].map(({ icon: Icon, label, href }) => (
              <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="flex items-center gap-2 glass border border-white/5 px-3 py-2
                           font-mono text-xs text-white/40 hover:text-neon-red hover:border-red-500/20 transition-all">
                <Icon size={12} />
                <span>{label}</span>
              </a>
            ))}
          </div>

          {/* CTA */}
          <div className="flex gap-3 pt-2">
            <a href="/projects"
              className="font-mono text-xs uppercase tracking-wider px-7 py-3 bg-neon-red text-white hover:bg-red-600 transition-all">
              View My Work
            </a>
            <a href="/resume.pdf" download
              className="font-mono text-xs uppercase tracking-wider px-7 py-3 glass border border-white/10 text-white/60 hover:text-white hover:border-white/20 transition-all">
              Download CV
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
