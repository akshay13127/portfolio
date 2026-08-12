import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { X, Upload, Save, Trash2 } from 'lucide-react'
import { projectsApi, tagsApi } from '@/lib/api'
import type { Project, Tag } from '@/types'

interface Props { project?: Project | null; onClose: () => void }
interface FormFields {
  title: string; short_desc: string; content: string
  demo_url: string; github_url: string
  status: 'live' | 'wip' | 'archived'; featured: boolean
}

type FormTab = 'details' | 'content' | 'media'

export function ProjectForm({ project, onClose }: Props) {
  const qc = useQueryClient()
  const [tab,          setTab]          = useState<FormTab>('details')
  const [selectedTags, setSelectedTags] = useState<number[]>(project?.tags.map(t => t.id) ?? [])
  const [coverFile,    setCoverFile]    = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(project?.cover_image ?? null)

  const { data: tags = [] } = useQuery<Tag[]>({
    queryKey: ['tags'],
    queryFn:  async () => { const { data } = await tagsApi.list(); return data.results ?? data },
  })

  const { register, handleSubmit } = useForm<FormFields>({
    defaultValues: {
      title:      project?.title      ?? '',
      short_desc: project?.short_desc ?? '',
      content:    project?.content    ?? '',
      demo_url:   project?.demo_url   ?? '',
      github_url: project?.github_url ?? '',
      status:     project?.status     ?? 'wip',
      featured:   project?.featured   ?? false,
    },
  })

  const saveMutation = useMutation({
    mutationFn: async (fields: FormFields) => {
      const fd = new FormData()
      Object.entries(fields).forEach(([k, v]) => fd.append(k, String(v)))
      selectedTags.forEach(id => fd.append('tag_ids', String(id)))
      if (coverFile) fd.append('cover_image', coverFile)
      return project
        ? projectsApi.update(project.slug, fd)
        : projectsApi.create(fd)
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); onClose() },
  })

  const deleteMutation = useMutation({
    mutationFn: () => projectsApi.delete(project!.slug),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); onClose() },
  })

  const toggleTag = (id: number) =>
    setSelectedTags(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  const handleCover = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  const TABS: FormTab[] = ['details', 'content', 'media']

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <motion.div initial={{ scale:0.95, opacity:0 }} animate={{ scale:1, opacity:1 }}
        exit={{ scale:0.95, opacity:0 }}
        className="w-full max-w-2xl glass border border-white/8 overflow-hidden max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <h2 className="font-display text-2xl tracking-wide">
            {project ? 'Edit Project' : 'New Project'}
          </h2>
          <div className="flex items-center gap-2">
            {project && (
              <button onClick={() => { if(confirm('Delete this project?')) deleteMutation.mutate() }}
                className="p-2 text-red-400/50 hover:text-red-400 transition-colors">
                <Trash2 size={15} />
              </button>
            )}
            <button onClick={onClose} className="p-2 text-white/30 hover:text-white transition-colors">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/5">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 font-mono text-xs uppercase tracking-wider py-3 transition-all ${
                tab===t ? 'text-neon-red border-b border-neon-red' : 'text-white/30 hover:text-white/60'
              }`}>{t}</button>
          ))}
        </div>

        <form onSubmit={handleSubmit(d => saveMutation.mutate(d))} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-4">

            {tab === 'details' && <>
              <Field label="Title *">
                <input {...register('title',{required:true})} placeholder="Project name"
                  className="input-dark" />
              </Field>
              <Field label="Short Description">
                <textarea {...register('short_desc')} rows={2} placeholder="One-liner…"
                  className="input-dark resize-none" />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Demo URL">
                  <input {...register('demo_url')} placeholder="https://…" className="input-dark" />
                </Field>
                <Field label="GitHub URL">
                  <input {...register('github_url')} placeholder="https://github.com/…" className="input-dark" />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Status">
                  <select {...register('status')} className="input-dark">
                    <option value="wip">WIP</option>
                    <option value="live">Live</option>
                    <option value="archived">Archived</option>
                  </select>
                </Field>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" {...register('featured')} className="w-4 h-4 accent-red-500" />
                    <span className="font-mono text-xs uppercase tracking-wider text-white/40">Featured</span>
                  </label>
                </div>
              </div>
              <Field label="Tags">
                <div className="flex flex-wrap gap-2">
                  {tags.map(tag => (
                    <button key={tag.id} type="button" onClick={() => toggleTag(tag.id)}
                      className={`tag-chip transition-all ${
                        selectedTags.includes(tag.id) ? 'tag-chip-red' : 'tag-chip-navy opacity-50 hover:opacity-100'
                      }`}>{tag.name}</button>
                  ))}
                  {tags.length === 0 && (
                    <span className="font-mono text-xs text-white/20">No tags yet — create them in the Tags tab</span>
                  )}
                </div>
              </Field>
            </>}

            {tab === 'content' && (
              <Field label="Content (Markdown)">
                <textarea {...register('content')} rows={20}
                  placeholder="## About this project&#10;&#10;Write with **markdown**..."
                  className="input-dark resize-none font-mono text-xs leading-relaxed" />
              </Field>
            )}

            {tab === 'media' && (
              <Field label="Cover Image">
                <label className="block cursor-pointer">
                  <div className="border border-dashed border-white/10 hover:border-neon-red/30 transition-all p-8 text-center">
                    {coverPreview
                      ? <img src={coverPreview} alt="cover" className="w-full h-52 object-cover" />
                      : <div className="flex flex-col items-center gap-3 text-white/20">
                          <Upload size={28} />
                          <span className="font-mono text-xs uppercase tracking-wider">Click to upload</span>
                        </div>
                    }
                  </div>
                  <input type="file" accept="image/*" onChange={handleCover} className="hidden" />
                </label>
              </Field>
            )}
          </div>

          <div className="px-6 pb-6 flex justify-end gap-3 border-t border-white/5 pt-4">
            <button type="button" onClick={onClose}
              className="font-mono text-xs uppercase tracking-wider px-6 py-2.5
                         border border-white/10 text-white/40 hover:text-white transition-all">
              Cancel
            </button>
            <button type="submit" disabled={saveMutation.isPending}
              className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider
                         px-6 py-2.5 bg-neon-red text-white hover:bg-red-600 transition-all disabled:opacity-40">
              <Save size={13} />
              {saveMutation.isPending ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="font-mono text-[11px] uppercase tracking-wider text-white/40 mb-1.5 block">{label}</label>
      {children}
    </div>
  )
}
