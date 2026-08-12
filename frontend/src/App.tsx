import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { Navbar }        from '@/components/layout/Navbar'
import { UpdatesTicker } from '@/components/layout/UpdatesTicker'
import { CustomCursor }  from '@/components/ui/CustomCursor'
import { useAuthStore }  from '@/store/auth'
import { AdminPage }     from '@/pages/AdminPage'
import AuthCallbackPage  from '@/pages/AuthCallbackPage'
import { HomePage, ProjectsPage, ProjectDetailPage, UpdatesPage } from '@/pages/pages'

const qc = new QueryClient({
  defaultOptions: { queries: { retry:1, staleTime:30_000 } },
})

function AppInner() {
  const { accessToken, fetchUser } = useAuthStore()
  useEffect(() => { if (accessToken) fetchUser() }, [accessToken]) // eslint-disable-line

  return (
    <div className="relative">
      <CustomCursor />
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/"                element={<Page><HomePage /></Page>} />
          <Route path="/projects"        element={<Page><ProjectsPage /></Page>} />
          <Route path="/projects/:slug"  element={<Page><ProjectDetailPage /></Page>} />
          <Route path="/updates"         element={<Page><UpdatesPage /></Page>} />
          <Route path="/admin"           element={<Page><AdminPage /></Page>} />
          <Route path="/auth/callback"   element={<AuthCallbackPage />} />
        </Routes>
      </AnimatePresence>
      <UpdatesTicker />
    </div>
  )
}

function Page({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} transition={{ duration:0.25 }}>
      {children}
    </motion.div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <AppInner />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
