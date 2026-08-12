import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Heart, Send, Pin, CheckCircle, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { guestbookApi } from '@/lib/api'
import { useAuthStore } from '@/store/auth'
import type { GuestbookEntry } from '@/types'

interface FormFields {
  name: string
  role: string
  message: string
  avatar_url: string
  website: string
}

function GuestbookCard({ entry, isOwner }: { entry: GuestbookEntry; isOwner: boolean }) {
  const qc = useQueryClient()
  const approveMutation = useMutation({
    mutationFn: () => guestbookApi.approve(entry.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guestbook'] }),
  })
  const pinMutation = useMutation({
    mutationFn: () => guestbookApi.pin(entry.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guestbook'] }),
  })
  const deleteMutation = useMutation({
    mutationFn: () => guestbookApi.delete(entry.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['guestbook'] }),
  })

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={`relative glass p-5 border transition-all ${
        entry.pinned ? 'border-neon-yellow/30' : 'border-white/5 hover:border-white/10'
      }`}
    >
      {entry.pinned && (
        <div className="absolute -top-2.5 left-4 flex items-center gap-1 bg-dark-base px-2">
          <Pin size={10} className="text-neon-yellow" />
          <span className="font-mono text-[9px] text-neon-yellow uppercase tracking-wider">Pinned</span>
        </div>
      )}

      {/* Author */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          {entry.avatar_url ? (
            <img src={entry.avatar_url} alt={entry.name}
              className="w-8 h-8 rounded-full object-cover border border-white/10" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-dark-card border border-white/10 flex items-center justify-center">
              <span className="font-display text-sm text-neon-red">{entry.name.charAt(0)}</span>
            </div>
          )}
          <div>
            <div className="font-mono text-xs text-white">{entry.name}</div>
            {entry.role && <div className="font-mono text-[10px] text-white/30">{entry.role}</div>}
          </div>
        </div>
        <div className="flex items-center gap-1">
          {isOwner && (
            <>
              <button onClick={() => approveMutation.mutate()}
                title={entry.approved ? 'Unapprove' : 'Approve'}
                className={`p-1.5 transition-colors ${entry.approved ? 'text-emerald-400' : 'text-white/20 hover:text-emerald-400'}`}>
                <CheckCircle size={13} />
              </button>
              <button onClick={() => pinMutation.mutate()}
                className={`p-1.5 transition-colors ${entry.pinned ? 'text-neon-yellow' : 'text-white/20 hover:text-neon-yellow'}`}>
                <Pin size={13} />
              </button>
              <button onClick={() => deleteMutation.mutate()}
                className="p-1.5 text-white/20 hover:text-red-400 transition-colors">
                <Trash2 size={13} />
              </button>
            </>
          )}
          <span className="font-mono text-[10px] text-white/15">
            {new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>

      <p className="text-sm text-white/55 leading-relaxed">"{entry.message}"</p>

      {entry.website && (
        <a href={entry.website} target="_blank" rel="noopener noreferrer"
          className="mt-2 font-mono text-[10px] text-white/20 hover:text-neon-red transition-colors block">
          {entry.website.replace(/https?:\/\//, '')}
        </a>
      )}
    </motion.div>
  )
}

export function GuestbookSection() {
  const { user } = useAuthStore()
  const qc = useQueryClient()
  const [submitted, setSubmitted] = useState(false)
  const isOwner = !!user?.is_owner

  const { data: entries = [] } = useQuery<GuestbookEntry[]>({
    queryKey: ['guestbook'],
    queryFn: async () => {
      const { data } = await guestbookApi.list()
      return data.results ?? data
    },
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormFields>()

  const submitMutation = useMutation({
    mutationFn: (data: FormFields) => guestbookApi.create(data),
    onSuccess: () => {
      setSubmitted(true)
      reset()
      qc.invalidateQueries({ queryKey: ['guestbook'] })
    },
  })

  const pinnedEntries  = entries.filter(e => e.pinned)
  const regularEntries = entries.filter(e => !e.pinned)

  return (
    <section className="py-24 px-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-14"
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="h-px w-10 bg-pink-500" />
          <span className="font-mono text-xs uppercase tracking-widest text-pink-400">
            Wall of Love
          </span>
          <Heart size={12} className="text-pink-400 fill-pink-400" />
        </div>
        <h2 className="font-display text-6xl md:text-7xl leading-none tracking-wide">
          GUEST
          <br />
          <span style={{ WebkitTextStroke: '1px rgba(236,72,153,0.4)', color: 'transparent' }}>
            BOOK
          </span>
        </h2>
      </motion.div>

      <div className="grid lg:grid-cols-[1fr_380px] gap-10">
        {/* Left — entries */}
        <div>
          {/* Pinned */}
          {pinnedEntries.length > 0 && (
            <div className="mb-6 space-y-3">
              <AnimatePresence>
                {pinnedEntries.map(e => <GuestbookCard key={e.id} entry={e} isOwner={isOwner} />)}
              </AnimatePresence>
            </div>
          )}

          {regularEntries.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-3">
              <AnimatePresence>
                {regularEntries.map(e => <GuestbookCard key={e.id} entry={e} isOwner={isOwner} />)}
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center py-16 border border-dashed border-white/10">
              <Heart size={28} className="text-pink-400/30 mx-auto mb-3" />
              <p className="font-mono text-xs text-white/20">
                Be the first to leave a message!
              </p>
            </div>
          )}
        </div>

        {/* Right — submission form */}
        <div className="lg:sticky lg:top-24 self-start">
          <div className="glass border border-white/5 p-7">
            <h3 className="font-display text-2xl tracking-wide mb-2">Leave a Message</h3>
            <p className="font-mono text-xs text-white/30 mb-6">
              Recruiter, collaborator, or just passing by — say hi!
              Messages are moderated before going live.
            </p>

            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="thanks"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-8"
                >
                  <div className="text-4xl mb-3">🎉</div>
                  <div className="font-display text-xl text-white mb-2">Thanks!</div>
                  <p className="font-mono text-xs text-white/30">
                    Your message is pending approval. Check back soon!
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-5 font-mono text-xs uppercase tracking-wider text-white/30 hover:text-white transition-colors"
                  >
                    Leave another
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={handleSubmit(d => submitMutation.mutate(d))}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <input
                        {...register('name', { required: true })}
                        placeholder="Your name *"
                        className="input-dark w-full text-sm"
                      />
                      {errors.name && <span className="font-mono text-[10px] text-red-400">Required</span>}
                    </div>
                    <input
                      {...register('role')}
                      placeholder="Role (optional)"
                      className="input-dark w-full text-sm"
                    />
                  </div>
                  <input
                    {...register('avatar_url')}
                    placeholder="Avatar URL (optional)"
                    className="input-dark w-full text-sm"
                  />
                  <input
                    {...register('website')}
                    placeholder="Website (optional)"
                    className="input-dark w-full text-sm"
                  />
                  <div>
                    <textarea
                      {...register('message', { required: true, maxLength: 500 })}
                      rows={4}
                      placeholder="Your message... *"
                      className="input-dark w-full text-sm resize-none"
                    />
                    {errors.message && <span className="font-mono text-[10px] text-red-400">Required (max 500 chars)</span>}
                  </div>
                  <button
                    type="submit"
                    disabled={submitMutation.isPending}
                    className="w-full flex items-center justify-center gap-2 font-mono text-xs uppercase tracking-wider
                               py-3 bg-pink-500 text-white hover:bg-pink-600 transition-all disabled:opacity-40"
                  >
                    <Send size={13} />
                    {submitMutation.isPending ? 'Sending…' : 'Send Message'}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
