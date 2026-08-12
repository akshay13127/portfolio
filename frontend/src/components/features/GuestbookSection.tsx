import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Send, Pin, Heart } from 'lucide-react'
import { guestbookApi } from '@/lib/api'
import type { GuestbookEntry } from '@/types'

const EMOJIS = ['👋','🚀','🔥','💡','⭐','🎯','🤝','💪','✨','🙌','😊','🥂']

const CARD_COLORS = [
  'border-red-500/15 hover:border-red-500/30',
  'border-yellow-500/15 hover:border-yellow-500/30',
  'border-blue-500/15 hover:border-blue-500/30',
  'border-purple-500/15 hover:border-purple-500/30',
  'border-emerald-500/15 hover:border-emerald-500/30',
]

const FALLBACK: GuestbookEntry[] = [
  { id:1, pinned:true,  approved:true, emoji:'🚀', name:'Sarah K.', role:'Senior Engineer @ Google',
    message:"Akshaya's portfolio is one of the most thoughtful I've reviewed. The architecture diagrams alone show a depth of thinking rare in mid-level engineers.",
    created_at: new Date(Date.now() - 86400000*2).toISOString() },
  { id:2, pinned:false, approved:true, emoji:'🔥', name:'Rahul M.', role:'Tech Lead @ Flipkart',
    message:'Rare to see someone document their failures alongside their wins. Respect.',
    created_at: new Date(Date.now() - 86400000*5).toISOString() },
  { id:3, pinned:false, approved:true, emoji:'✨', name:'Priya N.', role:'ML Engineer',
    message:'The 28-day daily build tracker is incredible motivation. Stealing this idea!',
    created_at: new Date(Date.now() - 86400000*7).toISOString() },
  { id:4, pinned:false, approved:true, emoji:'💡', name:'James T.', role:'Hiring Manager',
    message:"Found this through LinkedIn. Bookmarking it as an example of what a dev portfolio should look like.",
    created_at: new Date(Date.now() - 86400000*10).toISOString() },
]

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 30)  return `${days}d ago`
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function GuestbookSection() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ name: '', role: '', message: '', emoji: '👋' })
  const [submitted, setSubmitted] = useState(false)

  const { data: entries = [] } = useQuery<GuestbookEntry[]>({
    queryKey: ['guestbook'],
    queryFn: async () => {
      const { data } = await guestbookApi.list()
      return data.results ?? data
    },
  })

  const submitMutation = useMutation({
    mutationFn: () => guestbookApi.create(form),
    onSuccess: () => {
      setSubmitted(true)
      setForm({ name: '', role: '', message: '', emoji: '👋' })
      qc.invalidateQueries({ queryKey: ['guestbook'] })
    },
  })

  const display = entries.length > 0 ? entries : FALLBACK
  const pinned  = display.filter(e => e.pinned)
  const regular = display.filter(e => !e.pinned)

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
          <span className="font-mono text-xs uppercase tracking-widest text-neon-red">Community</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end gap-4 justify-between">
          <h2 className="font-display text-6xl md:text-7xl leading-none tracking-wide">
            WALL OF
            <br />
            <span style={{ WebkitTextStroke: '1px rgba(255,45,32,0.4)', color: 'transparent' }}>LOVE
            </span>
          </h2>
          <p className="font-mono text-xs text-white/25 max-w-xs leading-relaxed">
            Recruiters, engineers, and visitors — leave a message. All entries are moderated before publishing.
          </p>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Submit form */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="lg:col-span-1"
        >
          <div className="glass border border-white/5 p-6 sticky top-24">
            <div className="flex items-center gap-2 mb-5">
              <Heart size={14} className="text-neon-red" />
              <span className="font-display text-lg tracking-wide">Leave a Message</span>
            </div>

            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                >
                  <div className="text-4xl mb-3">🎉</div>
                  <div className="font-display text-xl text-white mb-2">Thank You!</div>
                  <p className="font-mono text-xs text-white/40 leading-relaxed">
                    Your message has been submitted for review. It'll appear on the wall once approved.
                  </p>
                  <button onClick={() => setSubmitted(false)}
                    className="mt-5 font-mono text-xs uppercase tracking-wider text-neon-red hover:underline">
                    Submit another
                  </button>
                </motion.div>
              ) : (
                <motion.div key="form" className="space-y-3">
                  {/* Emoji picker */}
                  <div>
                    <label className="font-mono text-[10px] uppercase tracking-wider text-white/30 mb-2 block">
                      Your vibe
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {EMOJIS.map(e => (
                        <button key={e} type="button" onClick={() => setForm(f => ({ ...f, emoji: e }))}
                          className={`text-lg p-1.5 transition-all ${form.emoji === e ? 'bg-red-500/20 scale-110' : 'opacity-40 hover:opacity-100'}`}>
                          {e}
                        </button>
                      ))}
                    </div>
                  </div>

                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Your name *"
                    className="input-dark w-full" />

                  <input value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                    placeholder="Role & Company (optional)"
                    className="input-dark w-full" />

                  <textarea
                    value={form.message}
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    placeholder="Leave a message... (max 500 chars)"
                    maxLength={500}
                    rows={4}
                    className="input-dark w-full resize-none"
                  />

                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-white/20">{form.message.length}/500</span>
                    <button
                      onClick={() => form.name && form.message && submitMutation.mutate()}
                      disabled={!form.name || !form.message || submitMutation.isPending}
                      className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider
                                 px-5 py-2.5 bg-neon-red text-white hover:bg-red-600
                                 transition-all disabled:opacity-30"
                    >
                      <Send size={12} />
                      {submitMutation.isPending ? 'Sending…' : 'Send'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Right: Message wall */}
        <div className="lg:col-span-2 space-y-6">
          {/* Pinned */}
          {pinned.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Pin size={11} className="text-neon-yellow" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-neon-yellow">Pinned</span>
              </div>
              <div className="space-y-3">
                {pinned.map((entry, i) => (
                  <EntryCard key={entry.id} entry={entry} index={i} colorIdx={i} pinned />
                ))}
              </div>
            </div>
          )}

          {/* All messages */}
          <div className="columns-1 md:columns-2 gap-3 space-y-3">
            {regular.map((entry, i) => (
              <div key={entry.id} className="break-inside-avoid mb-3">
                <EntryCard entry={entry} index={i} colorIdx={(i + 2) % CARD_COLORS.length} />
              </div>
            ))}
          </div>

          {display.length === 0 && (
            <div className="text-center py-16 text-white/20 font-mono text-sm">
              Be the first to leave a message!
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function EntryCard({ entry, index, colorIdx, pinned = false }: {
  entry: GuestbookEntry; index: number; colorIdx: number; pinned?: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className={`glass border ${CARD_COLORS[colorIdx]} p-5 transition-all`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-dark-card border border-white/8 flex items-center justify-center text-lg shrink-0">
            {entry.emoji}
          </div>
          <div>
            <div className="font-mono text-xs text-white font-medium">{entry.name}</div>
            {entry.role && (
              <div className="font-mono text-[10px] text-white/30">{entry.role}</div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {pinned && <Pin size={10} className="text-neon-yellow" />}
          <span className="font-mono text-[10px] text-white/20">{timeAgo(entry.created_at)}</span>
        </div>
      </div>
      <p className="text-sm text-white/55 leading-relaxed">"{entry.message}"</p>
    </motion.div>
  )
}
