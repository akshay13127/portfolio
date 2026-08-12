import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Github, LogOut, Shield } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { authApi } from '@/lib/api'

const LINKS = [
  { to: '/',         label: 'Home' },
  { to: '/projects', label: 'Projects' },
  { to: '/updates',  label: 'Updates' },
]

export function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname }    = useLocation()
  const { user, logout } = useAuthStore()

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0,   opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 glass border-b border-white/5"
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-baseline gap-0.5">
          <span className="font-display text-2xl tracking-wider text-white">AK</span>
          <span className="font-display text-2xl text-neon-red">.</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {LINKS.map(({ to, label }) => (
            <Link key={to} to={to}
              className="relative font-mono text-xs uppercase tracking-widest text-white/50 hover:text-white transition-colors">
              {label}
              {pathname === to && (
                <motion.div layoutId="nav-bar"
                  className="absolute -bottom-0.5 inset-x-0 h-px bg-neon-red" />
              )}
            </Link>
          ))}
          {user?.is_owner && (
            <Link to="/admin"
              className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-neon-yellow hover:text-yellow-300 transition-colors">
              <Shield size={11} /> Admin
            </Link>
          )}
        </div>

        {/* Auth button */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] text-white/30">{user.username}</span>
              <button onClick={logout}
                className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-white/30 hover:text-neon-red transition-colors">
                <LogOut size={12} /> Logout
              </button>
            </div>
          ) : (
            <a href={authApi.loginUrl()}
              className="flex items-center gap-2 glass-red border border-red-500/20 px-4 py-2
                         font-mono text-xs uppercase tracking-wider text-neon-red
                         hover:bg-red-500/10 transition-all">
              <Github size={13} /> Login
            </a>
          )}
        </div>

        {/* Mobile burger */}
        <button className="md:hidden text-white/60" onClick={() => setOpen(o => !o)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden glass border-t border-white/5 overflow-hidden"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {LINKS.map(({ to, label }) => (
                <Link key={to} to={to} onClick={() => setOpen(false)}
                  className="font-mono text-sm uppercase tracking-widest text-white/60 hover:text-white">
                  {label}
                </Link>
              ))}
              {user?.is_owner && (
                <Link to="/admin" onClick={() => setOpen(false)}
                  className="font-mono text-sm uppercase tracking-widest text-neon-yellow">
                  Admin
                </Link>
              )}
              {!user && (
                <a href={authApi.loginUrl()}
                  className="font-mono text-sm uppercase tracking-widest text-neon-red">
                  Login with GitHub
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
