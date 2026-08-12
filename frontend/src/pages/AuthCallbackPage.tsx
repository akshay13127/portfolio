import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/auth'

export default function AuthCallbackPage() {
  const [params] = useSearchParams()
  const navigate  = useNavigate()
  const { setTokens, fetchUser } = useAuthStore()
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    ran.current = true

    const access  = params.get('access')
    const refresh = params.get('refresh')
    const error   = params.get('auth_error')

    if (error) {
      navigate(`/?auth_error=${error}`, { replace: true })
      return
    }

    if (access && refresh) {
      setTokens(access, refresh)
      fetchUser().then(() => navigate('/admin', { replace: true }))
    } else {
      navigate('/', { replace: true })
    }
  }, []) // eslint-disable-line

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
        className="w-10 h-10 border-2 border-neon-red border-t-transparent rounded-full"
      />
      <p className="font-mono text-xs uppercase tracking-widest text-white/30">
        Authenticating…
      </p>
    </div>
  )
}
