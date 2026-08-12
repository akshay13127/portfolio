import { motion } from 'framer-motion'
import { Mail, Phone, Linkedin, Github, ArrowUpRight } from 'lucide-react'

const LINKS = [
  { icon: Mail,     label: 'Email',    value: 'akshayawankhade0@gmail.com', href: 'mailto:akshayawankhade0@gmail.com' },
  { icon: Phone,    label: 'Phone',    value: '+1 (260) 206-7415',           href: 'tel:+12602067415' },
  { icon: Linkedin, label: 'LinkedIn', value: 'akshay-kumar-wankhade',       href: 'https://linkedin.com/in/akshay-kumar-wankhade' },
  { icon: Github,   label: 'GitHub',   value: 'akshayawankhade0',            href: 'https://github.com/akshayawankhade0' },
]

export function ContactSection() {
  return (
    <section className="py-24 px-6 max-w-7xl mx-auto">
      {/* Big CTA block */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative glass border border-white/5 p-10 md:p-16 overflow-hidden mb-6"
      >
        {/* Background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(255,45,32,0.06)_0%,transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,rgba(255,190,11,0.04)_0%,transparent_70%)]" />

        <div className="relative grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <span className="h-px w-10 bg-neon-red" />
              <span className="font-mono text-xs uppercase tracking-widest text-neon-red">Let's Talk</span>
            </div>
            <h2 className="font-display text-[clamp(3rem,7vw,5.5rem)] leading-none tracking-wide mb-4">
              HAVE A<br />
              PROJECT?
            </h2>
            <p className="text-white/40 text-sm leading-relaxed max-w-sm">
              Open to full-time roles, freelance projects, and interesting collaborations.
              I respond within 24 hours.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            {LINKS.map(({ icon: Icon, label, value, href }) => (
              <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="group flex items-center justify-between glass border border-white/5
                           hover:border-neon-red/25 px-5 py-4 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-dark-card border border-white/5 flex items-center justify-center group-hover:border-red-500/20 transition-colors">
                    <Icon size={14} className="text-white/40 group-hover:text-neon-red transition-colors" />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-white/25">{label}</div>
                    <div className="font-mono text-xs text-white/60 group-hover:text-white transition-colors">{value}</div>
                  </div>
                </div>
                <ArrowUpRight size={14} className="text-white/20 group-hover:text-neon-red transition-colors" />
              </a>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Footer strip */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-6 border-t border-white/5">
        <div className="flex items-center gap-2">
          <span className="font-display text-xl text-white">AK</span>
          <span className="font-display text-xl text-neon-red">.</span>
          <span className="font-mono text-xs text-white/20 ml-2">Full Stack Engineer</span>
        </div>
        <p className="font-mono text-[11px] text-white/20">
          © {new Date().getFullYear()} Akshaya Kumar Wankhade. Built with Django + React.
        </p>
        <a href="#top" className="font-mono text-[11px] text-white/25 hover:text-neon-red transition-colors uppercase tracking-wider">
          Back to Top ↑
        </a>
      </div>
    </section>
  )
}
