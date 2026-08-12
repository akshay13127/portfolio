import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Navigate } from 'react-router-dom'
import { Plus, Edit2, Layers, Activity, MessageSquare, Tag as TagIcon,
         Trash2, Camera, Code2, Briefcase, Star, Upload,
         AlertTriangle, BookOpen, Heart, Clock, CheckCircle, Pin } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { projectsApi, tagsApi, updatesApi, skillsApi,
         experienceApi, testimonialsApi, photosApi,
         failedProjectsApi, learningApi, guestbookApi, dayTimelineApi } from '@/lib/api'
import { ProjectForm }  from '@/components/admin/ProjectForm'
import { DailyTracker } from '@/components/tracker/DailyTracker'
import type { Project, Tag, Update, Skill, Experience, Testimonial, Photo,
              FailedProject, LearningItem, GuestbookEntry, DayTimelineItem } from '@/types'

type Tab = 'projects' | 'tracker' | 'skills' | 'experience' | 'testimonials' | 'photos' |
           'failed' | 'learning' | 'guestbook' | 'daytimeline' | 'updates' | 'tags'

export function AdminPage() {
  const { user } = useAuthStore()
  const [tab, setTab] = useState<Tab>('projects')
  const [editProject, setEditProject] = useState<Project | null | undefined>(undefined)
  if (!user?.is_owner) return <Navigate to="/" replace />

  const TABS: { key: Tab; icon: any; label: string }[] = [
    { key: 'projects',     icon: Layers,        label: 'Projects'       },
    { key: 'tracker',      icon: Activity,      label: 'Tracker'        },
    { key: 'skills',       icon: Code2,         label: 'Skills'         },
    { key: 'experience',   icon: Briefcase,     label: 'Experience'     },
    { key: 'testimonials', icon: Star,          label: 'Testimonials'   },
    { key: 'photos',       icon: Camera,        label: 'Photos'         },
    { key: 'failed',       icon: AlertTriangle, label: 'Failed'         },
    { key: 'learning',     icon: BookOpen,      label: 'Learning'       },
    { key: 'guestbook',    icon: Heart,         label: 'Guestbook'      },
    { key: 'daytimeline',  icon: Clock,         label: 'Day Timeline'   },
    { key: 'updates',      icon: MessageSquare, label: 'Updates'        },
    { key: 'tags',         icon: TagIcon,       label: 'Tags'           },
    { key: 'failed',       icon: AlertTriangle, label: 'Failures'       },
    { key: 'learning',     icon: BookOpen,      label: 'Learning'       },
    { key: 'guestbook',    icon: Heart,         label: 'Guestbook'      },
    { key: 'daytimeline',  icon: Clock,         label: 'Day Timeline'   },
  ]

  return (
    <div className="min-h-screen pt-24 pb-24 px-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <span className="h-px w-10 bg-neon-yellow" />
          <span className="font-mono text-xs uppercase tracking-widest text-neon-yellow">Owner Panel</span>
        </div>
        <h1 className="font-display text-6xl tracking-wide">ADMIN</h1>
      </motion.div>

      <div className="flex gap-1 border-b border-white/5 mb-8 overflow-x-auto pb-px">
        {TABS.map(({ key, icon: Icon, label }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider px-4 py-3
                        border-b-2 whitespace-nowrap transition-all ${
              tab===key ? 'border-neon-yellow text-neon-yellow' : 'border-transparent text-white/30 hover:text-white/60'
            }`}>
            <Icon size={12}/>{label}
          </button>
        ))}
      </div>

      {tab === 'projects'     && <ProjectsTab     onEdit={setEditProject} />}
      {tab === 'tracker'      && <DailyTracker />}
      {tab === 'skills'       && <SkillsTab />}
      {tab === 'experience'   && <ExperienceTab />}
      {tab === 'testimonials' && <TestimonialsTab />}
      {tab === 'photos'       && <PhotosTab />}
      {tab === 'failed'       && <FailedTab />}
      {tab === 'learning'     && <LearningTab />}
      {tab === 'guestbook'    && <GuestbookAdminTab />}
      {tab === 'daytimeline'  && <DayTimelineTab />}
      {tab === 'updates'      && <UpdatesTab />}
      {tab === 'tags'         && <TagsTab />}

      <AnimatePresence>
        {editProject !== undefined && (
          <ProjectForm project={editProject} onClose={() => setEditProject(undefined)} />
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Projects ──────────────────────────────────────────────────────────────────
function ProjectsTab({ onEdit }: { onEdit: (p: Project | null) => void }) {
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: async () => { const { data } = await projectsApi.list({ ordering:'-created_at' }); return data.results ?? data },
  })
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <span className="font-mono text-xs text-white/30">{projects.length} projects</span>
        <button onClick={() => onEdit(null)}
          className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-5 py-2.5 bg-neon-red text-white hover:bg-red-600 transition-all">
          <Plus size={13}/> New Project
        </button>
      </div>
      <div className="space-y-2">
        {projects.map(p => (
          <div key={p.id} className="glass border border-white/5 px-5 py-4 flex items-center justify-between hover:border-white/10 transition-all">
            <div className="flex items-center gap-4 min-w-0">
              <span className={`font-mono text-[10px] uppercase px-2 py-1 shrink-0 ${
                p.status==='live' ? 'text-emerald-400 bg-emerald-400/10' :
                p.status==='wip'  ? 'text-neon-yellow bg-yellow-400/10'  :
                                    'text-white/20 bg-white/5'}`}>{p.status}</span>
              <span className="text-sm text-white truncate">{p.title}</span>
            </div>
            <button onClick={() => onEdit(p)} className="p-2 text-white/30 hover:text-neon-yellow transition-colors">
              <Edit2 size={13}/>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Skills ────────────────────────────────────────────────────────────────────
function SkillsTab() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ name:'', category:'language', level: 80 })
  const { data: skills = [] } = useQuery<Skill[]>({
    queryKey: ['skills'],
    queryFn: async () => { const { data } = await skillsApi.list(); return data.results ?? data },
  })
  const addMutation = useMutation({
    mutationFn: () => skillsApi.create(form),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['skills'] }); setForm({ name:'', category:'language', level:80 }) },
  })
  const delMutation = useMutation({
    mutationFn: (id:number) => skillsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey:['skills'] }),
  })
  const updateLevel = useMutation({
    mutationFn: ({ id, level }:{ id:number; level:number }) => skillsApi.update(id, { level }),
    onSuccess: () => qc.invalidateQueries({ queryKey:['skills'] }),
  })
  const CATS = ['language','framework','cloud','database','tool','other']
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="glass border border-white/5 p-5 space-y-3">
        <h3 className="font-display text-xl">Add Skill</h3>
        <div className="grid grid-cols-3 gap-3">
          <input value={form.name} onChange={e => setForm(f => ({...f, name:e.target.value}))}
            placeholder="Skill name" className="input-dark col-span-1" />
          <select value={form.category} onChange={e => setForm(f => ({...f, category:e.target.value}))}
            className="input-dark">
            {CATS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="flex items-center gap-2">
            <input type="range" min={10} max={100} value={form.level}
              onChange={e => setForm(f => ({...f, level:+e.target.value}))}
              className="flex-1 accent-red-500" />
            <span className="font-mono text-xs text-white/40 w-8">{form.level}%</span>
          </div>
        </div>
        <button onClick={() => form.name && addMutation.mutate()} disabled={!form.name}
          className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 bg-neon-red text-white disabled:opacity-30">
          Add Skill
        </button>
      </div>
      <div className="space-y-2">
        {skills.map(s => (
          <div key={s.id} className="glass border border-white/5 px-4 py-3 flex items-center gap-4">
            <span className="font-mono text-[10px] text-white/30 w-20 uppercase">{s.category}</span>
            <span className="text-sm text-white flex-1">{s.name}</span>
            <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-neon-red rounded-full" style={{ width:`${s.level}%` }} />
            </div>
            <span className="font-mono text-xs text-white/30 w-8">{s.level}%</span>
            <button onClick={() => delMutation.mutate(s.id)} className="text-white/20 hover:text-red-400 transition-colors">
              <Trash2 size={13}/>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Experience ────────────────────────────────────────────────────────────────
function ExperienceTab() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ type:'work', role:'', company:'', location:'', start_date:'', end_date:'', description:'' })
  const { data: items = [] } = useQuery<Experience[]>({
    queryKey: ['experiences'],
    queryFn: async () => { const { data } = await experienceApi.list(); return data.results ?? data },
  })
  const addMutation = useMutation({
    mutationFn: () => experienceApi.create(form),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['experiences'] }); setForm({ type:'work', role:'', company:'', location:'', start_date:'', end_date:'', description:'' }) },
  })
  const delMutation = useMutation({
    mutationFn: (id:number) => experienceApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey:['experiences'] }),
  })
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(p => ({...p, [k]: e.target.value}))

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="glass border border-white/5 p-5 space-y-3">
        <h3 className="font-display text-xl">Add Experience</h3>
        <div className="grid grid-cols-2 gap-3">
          <select value={form.type} onChange={f('type')} className="input-dark">
            <option value="work">Work</option>
            <option value="education">Education</option>
          </select>
          <input value={form.role} onChange={f('role')} placeholder="Role / Degree" className="input-dark" />
          <input value={form.company} onChange={f('company')} placeholder="Company / School" className="input-dark" />
          <input value={form.location} onChange={f('location')} placeholder="Location" className="input-dark" />
          <input value={form.start_date} onChange={f('start_date')} placeholder="Start (e.g. May 2022)" className="input-dark" />
          <input value={form.end_date} onChange={f('end_date')} placeholder="End (blank = Present)" className="input-dark" />
        </div>
        <textarea value={form.description} onChange={f('description')} rows={3}
          placeholder="Brief description..." className="input-dark resize-none w-full" />
        <button onClick={() => (form.role && form.company) && addMutation.mutate()}
          disabled={!form.role || !form.company}
          className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 bg-neon-red text-white disabled:opacity-30">
          Add Entry
        </button>
      </div>
      <div className="space-y-2">
        {items.map(item => (
          <div key={item.id} className="glass border border-white/5 px-5 py-4 flex items-start justify-between">
            <div>
              <div className="flex gap-2 mb-1">
                <span className="font-mono text-[10px] text-white/30 uppercase">{item.type}</span>
                <span className="font-mono text-[10px] text-white/20">{item.start_date} — {item.end_date || 'Present'}</span>
              </div>
              <div className="text-sm text-white">{item.role} @ {item.company}</div>
            </div>
            <button onClick={() => delMutation.mutate(item.id)} className="text-white/20 hover:text-red-400 transition-colors mt-1">
              <Trash2 size={13}/>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Testimonials ──────────────────────────────────────────────────────────────
function TestimonialsTab() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ name:'', role:'', quote:'', rating:5, avatar_url:'' })
  const { data: items = [] } = useQuery<Testimonial[]>({
    queryKey: ['testimonials'],
    queryFn: async () => { const { data } = await testimonialsApi.list(); return data.results ?? data },
  })
  const addMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData()
      Object.entries(form).forEach(([k,v]) => fd.append(k, String(v)))
      return testimonialsApi.create(fd)
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey:['testimonials'] }); setForm({ name:'', role:'', quote:'', rating:5, avatar_url:'' }) },
  })
  const delMutation = useMutation({
    mutationFn: (id:number) => testimonialsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey:['testimonials'] }),
  })
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({...p, [k]: k==='rating' ? +e.target.value : e.target.value}))

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="glass border border-white/5 p-5 space-y-3">
        <h3 className="font-display text-xl">Add Testimonial</h3>
        <div className="grid grid-cols-2 gap-3">
          <input value={form.name} onChange={f('name')} placeholder="Person's name" className="input-dark" />
          <input value={form.role} onChange={f('role')} placeholder="Role @ Company" className="input-dark" />
          <input value={form.avatar_url} onChange={f('avatar_url')} placeholder="Avatar URL (optional)" className="input-dark col-span-2" />
        </div>
        <textarea value={form.quote} onChange={f('quote')} rows={3}
          placeholder="Their testimonial..." className="input-dark resize-none w-full" />
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-white/30">Rating:</span>
          {[1,2,3,4,5].map(r => (
            <button key={r} onClick={() => setForm(p => ({...p, rating:r}))}
              className={`text-lg ${r <= form.rating ? 'text-neon-yellow' : 'text-white/10'}`}>★</button>
          ))}
        </div>
        <button onClick={() => (form.name && form.quote) && addMutation.mutate()}
          disabled={!form.name || !form.quote}
          className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 bg-neon-red text-white disabled:opacity-30">
          Add Testimonial
        </button>
      </div>
      <div className="space-y-2">
        {items.map(t => (
          <div key={t.id} className="glass border border-white/5 px-5 py-4 flex items-start justify-between">
            <div>
              <div className="text-sm text-white">{t.name} — <span className="text-white/40">{t.role}</span></div>
              <div className="text-xs text-white/30 mt-1 line-clamp-1">"{t.quote}"</div>
            </div>
            <button onClick={() => delMutation.mutate(t.id)} className="text-white/20 hover:text-red-400 ml-4 shrink-0">
              <Trash2 size={13}/>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Photos ────────────────────────────────────────────────────────────────────
function PhotosTab() {
  const qc = useQueryClient()
  const [category, setCategory] = useState('profile')
  const [caption, setCaption] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  const { data: photos = [] } = useQuery<Photo[]>({
    queryKey: ['photos'],
    queryFn: async () => { const { data } = await photosApi.list(); return data.results ?? data },
  })
  const addMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData()
      if (file) fd.append('image', file)
      fd.append('category', category)
      fd.append('caption', caption)
      return photosApi.create(fd)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey:['photos'] })
      setFile(null); setPreview(null); setCaption('')
    },
  })
  const delMutation = useMutation({
    mutationFn: (id:number) => photosApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey:['photos'] }),
  })

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f); setPreview(URL.createObjectURL(f))
  }

  const CATS = ['profile','work','speaking','travel','other']

  return (
    <div className="space-y-6">
      <div className="glass border border-white/5 p-5 space-y-4 max-w-xl">
        <h3 className="font-display text-xl">Upload Photo</h3>
        <div className="grid grid-cols-2 gap-3">
          <select value={category} onChange={e => setCategory(e.target.value)} className="input-dark">
            {CATS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input value={caption} onChange={e => setCaption(e.target.value)} placeholder="Caption (optional)" className="input-dark" />
        </div>
        <label className="block cursor-pointer">
          <div className="border border-dashed border-white/10 hover:border-neon-red/30 p-6 text-center transition-all">
            {preview
              ? <img src={preview} alt="preview" className="w-full h-32 object-cover" />
              : <div className="flex flex-col items-center gap-2 text-white/20">
                  <Upload size={24}/><span className="font-mono text-xs uppercase tracking-wider">Click to upload</span>
                </div>
            }
          </div>
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
        <button onClick={() => file && addMutation.mutate()} disabled={!file || addMutation.isPending}
          className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 bg-neon-red text-white disabled:opacity-30">
          {addMutation.isPending ? 'Uploading…' : 'Upload Photo'}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {photos.map(photo => (
          <div key={photo.id} className="group relative aspect-square overflow-hidden border border-white/5">
            <img src={photo.image} alt={photo.caption} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-dark-base/0 group-hover:bg-dark-base/60 transition-all flex flex-col items-center justify-center gap-2">
              <span className="font-mono text-[9px] text-white/0 group-hover:text-white/60 transition-colors uppercase">{photo.category}</span>
              <button onClick={() => delMutation.mutate(photo.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 bg-red-500/80 text-white">
                <Trash2 size={11}/>
              </button>
            </div>
          </div>
        ))}
        {photos.length === 0 && (
          <div className="col-span-full text-center py-12 text-white/20 font-mono text-sm">
            No photos yet. Upload your first one above.
          </div>
        )}
      </div>
    </div>
  )
}

// ── Updates ───────────────────────────────────────────────────────────────────
function UpdatesTab() {
  const qc = useQueryClient()
  const [msg, setMsg]     = useState('')
  const [emoji, setEmoji] = useState('🚀')
  const { data: updates = [] } = useQuery<Update[]>({
    queryKey: ['updates'],
    queryFn: async () => { const { data } = await updatesApi.list(); return data.results ?? data },
  })
  const addMutation = useMutation({
    mutationFn: () => updatesApi.create({ emoji, message: msg }),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['updates'] }); setMsg('') },
  })
  const delMutation = useMutation({
    mutationFn: (id:number) => updatesApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey:['updates'] }),
  })
  const EMOJIS = ['🚀','✅','🔧','⚡','🎯','📦','🔥','💡','🛠️','📝','🎉','🐛']
  return (
    <div className="max-w-2xl space-y-6">
      <div className="glass border border-white/5 p-5 space-y-4">
        <h3 className="font-display text-xl">Post Update</h3>
        <div className="flex flex-wrap gap-2">{EMOJIS.map(e => (
          <button key={e} onClick={() => setEmoji(e)}
            className={`text-xl p-2 transition-all ${emoji===e ? 'bg-red-500/20 scale-110' : 'opacity-50 hover:opacity-100'}`}>{e}</button>
        ))}</div>
        <input value={msg} onChange={e => setMsg(e.target.value)} placeholder="What did you ship today?"
          className="input-dark w-full" onKeyDown={e => e.key==='Enter' && msg && addMutation.mutate()} />
        <button onClick={() => msg && addMutation.mutate()} disabled={!msg}
          className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 bg-neon-red text-white disabled:opacity-30">Post</button>
      </div>
      <div className="space-y-2">{updates.map(u => (
        <div key={u.id} className="glass border border-white/5 px-4 py-3 flex items-center justify-between">
          <span className="text-sm text-white/60">{u.emoji} {u.message}</span>
          <button onClick={() => delMutation.mutate(u.id)} className="text-white/20 hover:text-red-400 ml-4">
            <Trash2 size={13}/>
          </button>
        </div>
      ))}</div>
    </div>
  )
}

// ── Tags ──────────────────────────────────────────────────────────────────────
function TagsTab() {
  const qc = useQueryClient()
  const [name, setName] = useState('')
  const { data: tags = [] } = useQuery<Tag[]>({
    queryKey: ['tags'],
    queryFn: async () => { const { data } = await tagsApi.list(); return data.results ?? data },
  })
  const addMutation = useMutation({
    mutationFn: () => tagsApi.create({ name, color:'#FF2D20' }),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['tags'] }); setName('') },
  })
  const delMutation = useMutation({
    mutationFn: (id:number) => tagsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey:['tags'] }),
  })
  return (
    <div className="max-w-lg space-y-4">
      <div className="flex gap-3">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="New tag…" className="input-dark flex-1"
          onKeyDown={e => e.key==='Enter' && name && addMutation.mutate()} />
        <button onClick={() => name && addMutation.mutate()} disabled={!name}
          className="font-mono text-xs uppercase tracking-wider px-5 py-2 bg-neon-red text-white disabled:opacity-30">Add</button>
      </div>
      <div className="flex flex-wrap gap-2">{tags.map(tag => (
        <div key={tag.id} className="flex items-center gap-1.5 tag-chip tag-chip-red">
          <span>{tag.name}</span>
          <button onClick={() => delMutation.mutate(tag.id)} className="opacity-40 hover:opacity-100 ml-1"><Trash2 size={9}/></button>
        </div>
      ))}</div>
    </div>
  )
}

// ── Failed Projects Tab ───────────────────────────────────────────────────────
function FailedTab() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ title:'', year:'', what_failed:'', what_learned:'', lesson_tag:'technical', stack:'' })
  const { data: items = [] } = useQuery<FailedProject[]>({
    queryKey: ['failed-projects'],
    queryFn: async () => { const { data } = await failedProjectsApi.list(); return data.results ?? data },
  })
  const addMutation = useMutation({
    mutationFn: () => failedProjectsApi.create({ ...form, stack: form.stack.split(',').map(s => s.trim()).filter(Boolean) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['failed-projects'] }); setForm({ title:'', year:'', what_failed:'', what_learned:'', lesson_tag:'technical', stack:'' }) },
  })
  const delMutation = useMutation({
    mutationFn: (id:number) => failedProjectsApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey:['failed-projects'] }),
  })
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))
  const TAGS = ['planning','technical','team','scope','timing','technology']

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="glass border border-white/5 p-5 space-y-3">
        <h3 className="font-display text-xl flex items-center gap-2"><AlertTriangle size={16} className="text-orange-400"/>Add Failed Project</h3>
        <div className="grid grid-cols-2 gap-3">
          <input value={form.title} onChange={f('title')} placeholder="Project title" className="input-dark" />
          <input value={form.year}  onChange={f('year')}  placeholder="Year (e.g. 2022)"  className="input-dark" />
          <select value={form.lesson_tag} onChange={f('lesson_tag')} className="input-dark">
            {TAGS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <input value={form.stack} onChange={f('stack')} placeholder="Stack (comma-separated)" className="input-dark" />
        </div>
        <textarea value={form.what_failed} onChange={f('what_failed')} rows={2} placeholder="What went wrong..." className="input-dark resize-none w-full" />
        <textarea value={form.what_learned} onChange={f('what_learned')} rows={2} placeholder="Key lesson learned..." className="input-dark resize-none w-full" />
        <button onClick={() => form.title && addMutation.mutate()} disabled={!form.title}
          className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 bg-orange-500 text-white disabled:opacity-30">Add Entry</button>
      </div>
      <div className="space-y-2">
        {items.map(item => (
          <div key={item.id} className="glass border border-white/5 px-5 py-4 flex items-start justify-between">
            <div>
              <div className="flex gap-2 mb-1">
                <span className="font-mono text-[10px] text-orange-400 uppercase">{item.lesson_tag}</span>
                <span className="font-mono text-[10px] text-white/20">{item.year}</span>
              </div>
              <div className="text-sm text-white">{item.title}</div>
            </div>
            <button onClick={() => delMutation.mutate(item.id)} className="text-white/20 hover:text-red-400 mt-1"><Trash2 size={13}/></button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Learning Tab ──────────────────────────────────────────────────────────────
function LearningTab() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ title:'', source:'book', url:'', progress:0, emoji:'📚', started_at: '', notes: '', is_active:true })
  const { data: items = [] } = useQuery<LearningItem[]>({
    queryKey: ['learning'],
    queryFn: async () => { const { data } = await learningApi.list(); return data.results ?? data },
  })
  const addMutation = useMutation({
    mutationFn: () => learningApi.create(form),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['learning'] }); setForm({ title:'', source:'book', url:'', progress:0, emoji:'📚', started_at: '', notes: '', is_active:true }) },
  })
  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }:{ id:number; is_active:boolean }) => learningApi.update(id, { is_active }),
    onSuccess: () => qc.invalidateQueries({ queryKey:['learning'] }),
  })
  const delMutation = useMutation({
    mutationFn: (id:number) => learningApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey:['learning'] }),
  })
  const SOURCES = ['manual','notion','youtube','book','course','article']
  const EMOJIS = ['📚','🎬','🦀','⚡','🤖','📐','🔷','🐍','🔧','🌐']
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="glass border border-white/5 p-5 space-y-3">
        <h3 className="font-display text-xl flex items-center gap-2"><BookOpen size={16} className="text-blue-400"/>Add Learning Item</h3>
        <div className="flex flex-wrap gap-2 mb-1">
          {EMOJIS.map(e => <button key={e} onClick={() => setForm(f => ({...f, emoji:e}))}
            className={`text-xl p-1.5 transition-all ${form.emoji===e ? 'bg-blue-500/20 scale-110' : 'opacity-50 hover:opacity-100'}`}>{e}</button>)}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input value={form.title} onChange={e => setForm(f => ({...f, title:e.target.value}))} placeholder="What are you learning?" className="input-dark col-span-2" />
          <select value={form.source} onChange={e => setForm(f => ({...f, source:e.target.value}))} className="input-dark">
            {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <input value={form.url} onChange={e => setForm(f => ({...f, url:e.target.value}))} placeholder="URL (optional)" className="input-dark" />
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-white/30">Progress: {form.progress}%</span>
          <input type="range" min={0} max={100} value={form.progress}
            onChange={e => setForm(f => ({...f, progress:+e.target.value}))}
            className="flex-1 accent-blue-500" />
        </div>
        <button onClick={() => form.title && addMutation.mutate()} disabled={!form.title}
          className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 bg-blue-500 text-white disabled:opacity-30">Add Item</button>
      </div>
      <div className="space-y-2">
        {items.map(item => (
          <div key={item.id} className="glass border border-white/5 px-4 py-3 flex items-center gap-3">
            <span className="text-lg">{item.emoji}</span>
            <span className={`flex-1 text-sm ${item.is_active ? 'text-white' : 'text-white/30 '}`}>{item.title}</span>
            <div className="w-24 h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-blue-400 rounded-full" style={{ width:`${item.progress}%` }} />
            </div>
            <span className="font-mono text-[10px] text-white/20 w-8">{item.progress}%</span>
            <button onClick={() => toggleMutation.mutate({ id:item.id, is_active:!item.is_active })}
              className={`transition-colors ${item.is_active ? 'text-emerald-400' : 'text-white/20'}`}>
              <CheckCircle size={14}/>
            </button>
            <button onClick={() => delMutation.mutate(item.id)} className="text-white/20 hover:text-red-400"><Trash2 size={13}/></button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Guestbook Admin Tab ───────────────────────────────────────────────────────
function GuestbookTab() {
  const qc = useQueryClient()
  const { data: entries = [] } = useQuery<GuestbookEntry[]>({
    queryKey: ['guestbook'],
    queryFn: async () => { const { data } = await guestbookApi.list(); return data.results ?? data },
  })
  const approveMutation = useMutation({
    mutationFn: (id:number) => guestbookApi.approve(id),
    onSuccess: () => qc.invalidateQueries({ queryKey:['guestbook'] }),
  })
  const pinMutation = useMutation({
    mutationFn: (id:number) => guestbookApi.pin(id),
    onSuccess: () => qc.invalidateQueries({ queryKey:['guestbook'] }),
  })
  const delMutation = useMutation({
    mutationFn: (id:number) => guestbookApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey:['guestbook'] }),
  })
  const pending  = entries.filter(e => !e.approved)
  const approved = entries.filter(e => e.approved)
  return (
    <div className="max-w-3xl space-y-6">
      {pending.length > 0 && (
        <div>
          <div className="font-mono text-xs uppercase tracking-wider text-orange-400 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
            Pending Approval ({pending.length})
          </div>
          <div className="space-y-2">
            {pending.map(e => (
              <div key={e.id} className="glass border border-orange-500/20 px-5 py-4 flex items-start justify-between">
                <div>
                  <div className="text-sm text-white">{e.name} {e.role && <span className="text-white/40">— {e.role}</span>}</div>
                  <div className="text-xs text-white/40 mt-1">"{e.message}"</div>
                </div>
                <div className="flex gap-2 ml-4 shrink-0">
                  <button onClick={() => approveMutation.mutate(e.id)} className="font-mono text-[10px] uppercase tracking-wider px-3 py-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/30 transition-all">Approve</button>
                  <button onClick={() => delMutation.mutate(e.id)} className="p-1.5 text-white/20 hover:text-red-400"><Trash2 size={13}/></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div>
        <div className="font-mono text-xs uppercase tracking-wider text-emerald-400 mb-3">Approved ({approved.length})</div>
        <div className="space-y-2">
          {approved.map(e => (
            <div key={e.id} className="glass border border-white/5 px-5 py-4 flex items-start justify-between">
              <div>
                <div className="text-sm text-white">{e.name} {e.role && <span className="text-white/40">— {e.role}</span>}</div>
                <div className="text-xs text-white/30 mt-1 line-clamp-1">"{e.message}"</div>
              </div>
              <div className="flex gap-2 ml-4 shrink-0">
                <button onClick={() => pinMutation.mutate(e.id)}
                  className={`p-1.5 transition-colors ${e.pinned ? 'text-neon-yellow' : 'text-white/20 hover:text-neon-yellow'}`}>
                  <Pin size={13}/>
                </button>
                <button onClick={() => delMutation.mutate(e.id)} className="p-1.5 text-white/20 hover:text-red-400"><Trash2 size={13}/></button>
              </div>
            </div>
          ))}
          {approved.length === 0 && <div className="text-center py-8 text-white/20 font-mono text-sm">No approved entries yet.</div>}
        </div>
      </div>
    </div>
  )
}

// ── Day Timeline Admin Tab ────────────────────────────────────────────────────
function DayTimelineTab() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ time:'', title:'', description:'', emoji:'⏰', color:'#FF2D20' })
  const { data: items = [] } = useQuery<DayTimelineItem[]>({
    queryKey: ['day-timeline'],
    queryFn: async () => { const { data } = await dayTimelineApi.list(); return data.results ?? data },
  })
  const addMutation = useMutation({
    mutationFn: () => dayTimelineApi.create(form),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['day-timeline'] }); setForm({ time:'', title:'', description:'', emoji:'⏰', color:'#FF2D20' }) },
  })
  const delMutation = useMutation({
    mutationFn: (id:number) => dayTimelineApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey:['day-timeline'] }),
  })
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))
  const EMOJIS = ['⏰','☀️','📖','💻','🍱','🔨','📝','🏋️','🎮','🌙','☕','🚶']
  const COLORS = ['#FF2D20','#FFBE0B','#60a5fa','#34d399','#a855f7','#fb923c','#9ca3af']

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="glass border border-white/5 p-5 space-y-3">
        <h3 className="font-display text-xl flex items-center gap-2"><Clock size={16} className="text-purple-400"/>Add Timeline Item</h3>
        <div className="flex flex-wrap gap-2">
          {EMOJIS.map(e => <button key={e} onClick={() => setForm(f => ({...f, emoji:e}))}
            className={`text-xl p-1.5 transition-all ${form.emoji===e ? 'scale-125 bg-white/10' : 'opacity-50 hover:opacity-100'}`}>{e}</button>)}
        </div>
        <div className="flex gap-2">
          {COLORS.map(c => <button key={c} onClick={() => setForm(f => ({...f, color:c}))}
            className={`w-6 h-6 rounded-full transition-all ${form.color===c ? 'ring-2 ring-white scale-110' : ''}`}
            style={{ background: c }} />)}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input value={form.time} onChange={f('time')} placeholder="Time (e.g. 07:00 AM)" className="input-dark" />
          <input value={form.title} onChange={f('title')} placeholder="Activity title" className="input-dark" />
        </div>
        <textarea value={form.description} onChange={f('description')} rows={2}
          placeholder="Brief description..." className="input-dark resize-none w-full" />
        <button onClick={() => (form.time && form.title) && addMutation.mutate()} disabled={!form.time || !form.title}
          className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 bg-purple-500 text-white disabled:opacity-30">Add Item</button>
      </div>
      <div className="space-y-2">
        {items.map(item => (
          <div key={item.id} className="glass border border-white/5 px-4 py-3 flex items-center gap-3">
            <span className="text-lg">{item.emoji}</span>
            <div className="w-2 h-2 rounded-full shrink-0" style={{ background: item.color }} />
            <span className="font-mono text-[10px] text-white/30 w-20">{item.time}</span>
            <span className="text-sm text-white flex-1">{item.title}</span>
            <button onClick={() => delMutation.mutate(item.id)} className="text-white/20 hover:text-red-400"><Trash2 size={13}/></button>
          </div>
        ))}
        {items.length === 0 && <div className="text-center py-8 text-white/20 font-mono text-sm">No timeline items — add your typical day above.</div>}
      </div>
    </div>
  )
}

// ── Failed Projects Admin ──────────────────────────────────────────────────────
function FailedProjectsAdminTab() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ title:'', year: new Date().getFullYear().toString(), what_it_was:'', what_went_wrong:'', what_i_learned:'', tech_stack:'', emoji:'💀' })
  const { data: items = [] } = useQuery<FailedProject[]>({
    queryKey: ['failed-projects'],
    queryFn: async () => { const { data } = await failedProjectsApi.list(); return data.results ?? data },
  })
  const addMutation = useMutation({
    mutationFn: () => failedProjectsApi.create({ ...form, tech_stack: form.tech_stack.split(',').map(s => s.trim()).filter(Boolean) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey:['failed-projects'] }); setForm({ title:'', year: new Date().getFullYear().toString(), what_it_was:'', what_went_wrong:'', what_i_learned:'', tech_stack:'', emoji:'💀' }) },
  })
  const delMutation = useMutation({ mutationFn: (id:number) => failedProjectsApi.delete(id), onSuccess: () => qc.invalidateQueries({ queryKey:['failed-projects'] }) })
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(p => ({...p, [k]: e.target.value}))
  const EMOJIS_F = ['💀','🔥','📉','💥','🚫','❌','😵','🪦']

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="glass border border-white/5 p-5 space-y-3">
        <h3 className="font-display text-xl">Add Failed Project</h3>
        <div className="flex gap-2 mb-2">{EMOJIS_F.map(e => <button key={e} type="button" onClick={() => setForm(f => ({...f, emoji:e}))} className={`text-xl p-1.5 ${form.emoji===e?'bg-red-500/20 scale-110':'opacity-40 hover:opacity-100'}`}>{e}</button>)}</div>
        <div className="grid grid-cols-2 gap-3">
          <input value={form.title} onChange={f('title')} placeholder="Project title" className="input-dark" />
          <input value={form.year} onChange={f('year')} placeholder="Year" className="input-dark" />
          <input value={form.tech_stack} onChange={f('tech_stack')} placeholder="Tech stack (comma-separated)" className="input-dark col-span-2" />
        </div>
        <textarea value={form.what_it_was} onChange={f('what_it_was')} rows={2} placeholder="What were you trying to build?" className="input-dark resize-none w-full" />
        <textarea value={form.what_went_wrong} onChange={f('what_went_wrong')} rows={2} placeholder="What went wrong?" className="input-dark resize-none w-full" />
        <textarea value={form.what_i_learned} onChange={f('what_i_learned')} rows={2} placeholder="What did you learn?" className="input-dark resize-none w-full" />
        <button onClick={() => form.title && addMutation.mutate()} disabled={!form.title} className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 bg-neon-red text-white disabled:opacity-30">Add Entry</button>
      </div>
      <div className="space-y-2">
        {items.map(item => (
          <div key={item.id} className="glass border border-white/5 px-5 py-4 flex items-center justify-between">
            <div><span className="mr-2">{item.emoji}</span><span className="text-sm text-white">{item.title}</span><span className="font-mono text-[10px] text-white/30 ml-3">{item.year}</span></div>
            <button onClick={() => delMutation.mutate(item.id)} className="text-white/20 hover:text-red-400"><Trash2 size={13}/></button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Learning Admin ─────────────────────────────────────────────────────────────
function LearningAdminTab() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ title:'', resource_type:'course', source:'', url:'', progress:0, status:'active', notes:'' })
  const { data: items = [] } = useQuery<LearningItem[]>({
    queryKey: ['learning'],
    queryFn: async () => { const { data } = await learningApi.list(); return data.results ?? data },
  })
  const addMutation = useMutation({ mutationFn: () => learningApi.create(form), onSuccess: () => { qc.invalidateQueries({ queryKey:['learning'] }); setForm({ title:'', resource_type:'course', source:'', url:'', progress:0, status:'active', notes:'' }) } })
  const delMutation = useMutation({ mutationFn: (id:number) => learningApi.delete(id), onSuccess: () => qc.invalidateQueries({ queryKey:['learning'] }) })
  const updateProgress = useMutation({ mutationFn: ({id,progress}:{id:number;progress:number}) => learningApi.update(id, {progress}), onSuccess: () => qc.invalidateQueries({ queryKey:['learning'] }) })
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) => setForm(p => ({...p, [k]: k==='progress'?+e.target.value:e.target.value}))

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="glass border border-white/5 p-5 space-y-3">
        <h3 className="font-display text-xl">Add Learning Item</h3>
        <div className="grid grid-cols-2 gap-3">
          <input value={form.title} onChange={f('title')} placeholder="Title" className="input-dark col-span-2" />
          <select value={form.resource_type} onChange={f('resource_type')} className="input-dark">
            {['course','book','video','docs','project','other'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={form.status} onChange={f('status')} className="input-dark">
            {['active','paused','completed'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <input value={form.source} onChange={f('source')} placeholder="Source (e.g. Udemy)" className="input-dark" />
          <input value={form.url} onChange={f('url')} placeholder="URL (optional)" className="input-dark" />
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-white/30">Progress:</span>
          <input type="range" min={0} max={100} value={form.progress} onChange={f('progress')} className="flex-1 accent-red-500" />
          <span className="font-mono text-xs text-white/40 w-8">{form.progress}%</span>
        </div>
        <textarea value={form.notes} onChange={f('notes')} rows={2} placeholder="Notes..." className="input-dark resize-none w-full" />
        <button onClick={() => form.title && addMutation.mutate()} disabled={!form.title} className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 bg-neon-red text-white disabled:opacity-30">Add Item</button>
      </div>
      <div className="space-y-2">
        {items.map(item => (
          <div key={item.id} className="glass border border-white/5 px-5 py-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white">{item.title}</span>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] text-white/30">{item.status}</span>
                <button onClick={() => delMutation.mutate(item.id)} className="text-white/20 hover:text-red-400"><Trash2 size={12}/></button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="range" min={0} max={100} value={item.progress}
                onChange={e => updateProgress.mutate({id:item.id, progress:+e.target.value})}
                className="flex-1 accent-red-500 h-1" />
              <span className="font-mono text-[10px] text-white/30">{item.progress}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Guestbook Admin ────────────────────────────────────────────────────────────
function GuestbookAdminTab() {
  const qc = useQueryClient()
  const { data: entries = [] } = useQuery<GuestbookEntry[]>({
    queryKey: ['guestbook-all'],
    queryFn: async () => { const { data } = await guestbookApi.list(); return data.results ?? data },
  })
  const approveMutation = useMutation({ mutationFn: (id:number) => guestbookApi.approve(id), onSuccess: () => qc.invalidateQueries({ queryKey:['guestbook-all'] }) })
  const pinMutation     = useMutation({ mutationFn: (id:number) => guestbookApi.pin(id),     onSuccess: () => qc.invalidateQueries({ queryKey:['guestbook-all'] }) })
  const delMutation     = useMutation({ mutationFn: (id:number) => guestbookApi.delete(id),  onSuccess: () => qc.invalidateQueries({ queryKey:['guestbook-all'] }) })

  const pending  = entries.filter(e => !e.approved)
  const approved = entries.filter(e => e.approved)

  return (
    <div className="max-w-3xl space-y-6">
      {pending.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-neon-yellow animate-pulse" />
            <span className="font-mono text-xs text-neon-yellow uppercase tracking-wider">Pending Review ({pending.length})</span>
          </div>
          <div className="space-y-2">
            {pending.map(e => (
              <div key={e.id} className="glass border border-yellow-500/15 px-5 py-4">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div><span className="text-sm text-white">{e.name}</span>{e.role && <span className="font-mono text-[10px] text-white/30 ml-2">{e.role}</span>}</div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => approveMutation.mutate(e.id)} className="font-mono text-[10px] text-emerald-400 border border-emerald-500/30 px-3 py-1 hover:bg-emerald-500/10 transition-all">Approve</button>
                    <button onClick={() => delMutation.mutate(e.id)} className="font-mono text-[10px] text-red-400 border border-red-500/30 px-3 py-1 hover:bg-red-500/10 transition-all">Reject</button>
                  </div>
                </div>
                <p className="text-xs text-white/50">"{e.message}"</p>
              </div>
            ))}
          </div>
        </div>
      )}
      <div>
        <div className="font-mono text-xs text-white/30 uppercase tracking-wider mb-3">Approved ({approved.length})</div>
        <div className="space-y-2">
          {approved.map(e => (
            <div key={e.id} className="glass border border-white/5 px-5 py-3 flex items-center justify-between">
              <div><span className="mr-2">{e.emoji}</span><span className="text-sm text-white">{e.name}</span>{e.pinned && <span className="font-mono text-[10px] text-neon-yellow ml-2">📌 Pinned</span>}</div>
              <div className="flex items-center gap-2">
                <button onClick={() => pinMutation.mutate(e.id)} className="font-mono text-[10px] text-white/30 hover:text-neon-yellow transition-colors">{e.pinned ? 'Unpin' : 'Pin'}</button>
                <button onClick={() => delMutation.mutate(e.id)} className="text-white/20 hover:text-red-400"><Trash2 size={12}/></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Day Timeline Admin ─────────────────────────────────────────────────────────
function DayTimelineAdminTab() {
  const qc = useQueryClient()
  const [form, setForm] = useState({ time:'', title:'', description:'', emoji:'⏰', category:'work', order:0 })
  const { data: items = [] } = useQuery<DayTimelineItem[]>({
    queryKey: ['day-timeline'],
    queryFn: async () => { const { data } = await dayTimelineApi.list(); return data.results ?? data },
  })
  const addMutation = useMutation({ mutationFn: () => dayTimelineApi.create(form), onSuccess: () => { qc.invalidateQueries({ queryKey:['day-timeline'] }); setForm({ time:'', title:'', description:'', emoji:'⏰', category:'work', order:0 }) } })
  const delMutation = useMutation({ mutationFn: (id:number) => dayTimelineApi.delete(id), onSuccess: () => qc.invalidateQueries({ queryKey:['day-timeline'] }) })
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) => setForm(p => ({...p, [k]: k==='order'?+e.target.value:e.target.value}))
  const DAY_EMOJIS = ['⏰','🌅','☕','🎯','💻','🏃','🍱','📚','🏋️','🌙','📖','🍽️','🎮','🤝']

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="glass border border-white/5 p-5 space-y-3">
        <h3 className="font-display text-xl">Add Timeline Entry</h3>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {DAY_EMOJIS.map(e => <button key={e} type="button" onClick={() => setForm(f => ({...f, emoji:e}))} className={`text-lg p-1.5 ${form.emoji===e?'bg-red-500/20 scale-110':'opacity-40 hover:opacity-100'}`}>{e}</button>)}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input value={form.time} onChange={f('time')} placeholder="Time (e.g. 7:00 AM)" className="input-dark" />
          <input value={form.title} onChange={f('title')} placeholder="Activity title" className="input-dark" />
          <select value={form.category} onChange={f('category')} className="input-dark">
            {['morning','work','break','learning','evening','other'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="number" value={form.order} onChange={f('order')} placeholder="Order (0=first)" className="input-dark" />
        </div>
        <textarea value={form.description} onChange={f('description')} rows={2} placeholder="Description..." className="input-dark resize-none w-full" />
        <button onClick={() => form.time && form.title && addMutation.mutate()} disabled={!form.time||!form.title} className="font-mono text-xs uppercase tracking-wider px-6 py-2.5 bg-neon-red text-white disabled:opacity-30">Add Entry</button>
      </div>
      <div className="space-y-2">
        {items.map(item => (
          <div key={item.id} className="glass border border-white/5 px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span>{item.emoji}</span>
              <span className="font-mono text-[10px] text-white/30">{item.time}</span>
              <span className="text-sm text-white">{item.title}</span>
              <span className="font-mono text-[9px] text-white/20 uppercase">{item.category}</span>
            </div>
            <button onClick={() => delMutation.mutate(item.id)} className="text-white/20 hover:text-red-400"><Trash2 size={12}/></button>
          </div>
        ))}
      </div>
    </div>
  )
}
