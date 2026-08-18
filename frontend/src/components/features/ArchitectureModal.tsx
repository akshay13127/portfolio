import { useState, useCallback, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation } from '@tanstack/react-query'
import { X, Save, Trash2, Layout } from 'lucide-react'
import { architectureApi } from '@/lib/api'
import type { Project } from '@/types'

const NODE_TYPES_CONFIG = [
  { type: 'client',  emoji: '🌐', color: '#7eb3ff', label: 'Client'   },
  { type: 'api',     emoji: '🖥',  color: '#FF2D20', label: 'API'      },
  { type: 'service', emoji: '⚙',  color: '#FFBE0B', label: 'Service'  },
  { type: 'db',      emoji: '🗄',  color: '#34d399', label: 'Database' },
  { type: 'cache',   emoji: '⚡',  color: '#c084fc', label: 'Cache'    },
  { type: 'cloud',   emoji: '☁',  color: '#fb923c', label: 'Cloud'    },
  { type: 'auth',    emoji: '🔒',  color: '#f472b6', label: 'Auth'     },
  { type: 'queue',   emoji: '↔',  color: '#a3e635', label: 'Queue'    },
]

interface ArchNode {
  id: string; type: string; label: string
  x: number;  y: number;   description?: string
}
interface ArchEdge {
  id: string; from: string; to: string; label?: string
}

const DEFAULT_NODES: ArchNode[] = [
  { id:'n1', type:'client',  label:'React Frontend', x:40,  y:140 },
  { id:'n2', type:'api',     label:'Django REST API', x:240, y:140 },
  { id:'n3', type:'db',      label:'PostgreSQL',      x:460, y:80  },
  { id:'n4', type:'cache',   label:'Redis',           x:460, y:200 },
  { id:'n5', type:'cloud',   label:'AWS S3',          x:240, y:300 },
  { id:'n6', type:'auth',    label:'GitHub OAuth',    x:40,  y:300 },
]
const DEFAULT_EDGES: ArchEdge[] = [
  { id:'e1', from:'n1', to:'n2', label:'REST / JWT'  },
  { id:'e2', from:'n2', to:'n3', label:'ORM queries' },
  { id:'e3', from:'n2', to:'n4', label:'Cache'       },
  { id:'e4', from:'n2', to:'n5', label:'Upload'      },
  { id:'e5', from:'n6', to:'n1', label:'Token'       },
]

function ArchNodeEl({ node, selected, isEditing, onSelect, onDrag, onDelete }: {
  node: ArchNode; selected: boolean; isEditing: boolean
  onSelect: () => void; onDrag: (id:string,x:number,y:number)=>void; onDelete:(id:string)=>void
}) {
  const cfg = NODE_TYPES_CONFIG.find(t => t.type === node.type) ?? NODE_TYPES_CONFIG[1]
  const [dragging, setDragging] = useState(false)
  const [start, setStart] = useState({ mx:0, my:0, nx:0, ny:0 })

  const onMouseDown = (e: React.MouseEvent) => {
    if (!isEditing) return
    e.stopPropagation()
    setDragging(true)
    setStart({ mx:e.clientX, my:e.clientY, nx:node.x, ny:node.y })
    onSelect()
  }

  useEffect(() => {
    if (!dragging) return
    const move = (e: MouseEvent) => onDrag(node.id, start.nx+e.clientX-start.mx, start.ny+e.clientY-start.my)
    const up   = () => setDragging(false)
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
  }, [dragging, start, node.id, onDrag])

  return (
    <g transform={`translate(${node.x},${node.y})`}
       onMouseDown={onMouseDown} onClick={e => { e.stopPropagation(); onSelect() }}
       style={{ cursor: isEditing ? 'grab' : 'pointer' }}>
      {selected && <rect x={-3} y={-3} width={126} height={66} rx={6} fill="none" stroke={cfg.color} strokeWidth={2} opacity={0.5}/>}
      <rect x={0} y={0} width={120} height={60} rx={4} fill="rgba(13,17,23,0.9)"
        stroke={selected ? cfg.color : 'rgba(255,255,255,0.08)'} strokeWidth={selected ? 1.5 : 1}/>
      <rect x={0} y={0} width={4} height={60} rx={2} fill={cfg.color}/>
      <rect x={12} y={18} width={24} height={24} rx={3} fill={`${cfg.color}18`}/>
      <text x={24} y={32} textAnchor="middle" dominantBaseline="middle" fontSize={13}>{cfg.emoji}</text>
      <text x={46} y={26} fontSize={9} fill="white" fontFamily="DM Mono,monospace">
        {node.label.length > 13 ? node.label.slice(0,13)+'…' : node.label}
      </text>
      <text x={46} y={40} fontSize={8} fill={cfg.color} fontFamily="DM Mono,monospace"
        style={{ textTransform:'uppercase', letterSpacing:'0.1em' }}>
        {node.type.toUpperCase()}
      </text>
      {selected && isEditing && (
        <g onClick={e => { e.stopPropagation(); onDelete(node.id) }} style={{ cursor:'pointer' }}>
          <circle cx={116} cy={4} r={7} fill="#FF2D20"/>
          <text x={116} y={5} textAnchor="middle" dominantBaseline="middle" fontSize={10} fill="white">×</text>
        </g>
      )}
    </g>
  )
}

function EdgeEl({ edge, nodes }: { edge: ArchEdge; nodes: ArchNode[] }) {
  const from = nodes.find(n => n.id === edge.from)
  const to   = nodes.find(n => n.id === edge.to)
  if (!from || !to) return null
  const x1=from.x+120, y1=from.y+30, x2=to.x, y2=to.y+30, mx=(x1+x2)/2
  return (
    <g>
      <defs>
        <marker id={`arr-${edge.id}`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={6} markerHeight={6} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(255,255,255,0.2)"/>
        </marker>
      </defs>
      <path d={`M ${x1},${y1} C ${mx},${y1} ${mx},${y2} ${x2},${y2}`}
        fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={1.5}
        markerEnd={`url(#arr-${edge.id})`} strokeDasharray="4,2"/>
      {edge.label && (
        <text x={(x1+x2)/2} y={(y1+y2)/2-8} textAnchor="middle"
          fontSize={8} fill="rgba(255,255,255,0.35)" fontFamily="DM Mono,monospace">
          {edge.label}
        </text>
      )}
    </g>
  )
}

interface ModalProps { project: Project; onClose: () => void; isOwner?: boolean }

export function ArchitectureModal({ project, onClose, isOwner=false }: ModalProps) {
  const parse = <T,>(val: unknown, fb: T): T => {
    if (Array.isArray(val) && val.length > 0) return val as unknown as T
    if (typeof val === 'string') { try { return JSON.parse(val) } catch { return fb } }
    return fb
  }

  const [nodes, setNodes]       = useState<ArchNode[]>(() => parse(project.architecture_nodes, DEFAULT_NODES))
  const [edges]                 = useState<ArchEdge[]>(() => parse(project.architecture_edges, DEFAULT_EDGES))
  const [selected, setSelected] = useState<string|null>(null)
  const [editing, setEditing]   = useState(false)
  const [saved, setSaved]       = useState(false)

  const saveMutation = useMutation({
    mutationFn: () => architectureApi.save(project.slug, nodes as object[], edges as object[]),
    onSuccess: () => { setSaved(true); setTimeout(() => setSaved(false), 2000) },
  })

  const addNode = (type: string) => {
    const cfg = NODE_TYPES_CONFIG.find(t => t.type === type)!
    setNodes(ns => [...ns, { id:`n${Date.now()}`, type, label:cfg.label, x:Math.random()*280+80, y:Math.random()*180+80 }])
  }

  const dragNode = useCallback((id:string, x:number, y:number) =>
    setNodes(ns => ns.map(n => n.id===id ? {...n,x,y} : n)), [])

  const deleteNode = (id:string) => { setNodes(ns => ns.filter(n => n.id!==id)); setSelected(null) }

  const selectedNode = nodes.find(n => n.id === selected)

  const modal = (
    <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
      className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}>
      <motion.div initial={{ scale:0.95, opacity:0 }} animate={{ scale:1, opacity:1 }}
        exit={{ scale:0.95, opacity:0 }}
        className="w-full max-w-5xl glass border border-white/8 overflow-hidden flex flex-col"
        style={{ height:'85vh' }} onClick={e => e.stopPropagation()}>

        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Layout size={14} className="text-neon-red"/>
              <span className="font-mono text-xs uppercase tracking-wider text-neon-red">Architecture</span>
            </div>
            <h2 className="font-display text-xl tracking-wide">{project.title}</h2>
          </div>
          <div className="flex items-center gap-3">
            {isOwner && <>
              <button onClick={() => setEditing(e => !e)}
                className={`font-mono text-xs uppercase tracking-wider px-4 py-2 border transition-all ${
                  editing ? 'border-neon-yellow text-neon-yellow bg-yellow-500/10' : 'border-white/10 text-white/40 hover:border-white/20'}`}>
                {editing ? 'Editing' : 'Edit Mode'}
              </button>
              <button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}
                className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider px-4 py-2 bg-neon-red text-white hover:bg-red-600 transition-all disabled:opacity-40">
                <Save size={12}/>
                {saved ? '✓ Saved' : saveMutation.isPending ? 'Saving…' : 'Save'}
              </button>
            </>}
            <button onClick={onClose} className="p-2 text-white/30 hover:text-white transition-colors">
              <X size={16}/>
            </button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0">
          {isOwner && (editing || selectedNode) && (
            <div className="w-48 border-r border-white/5 flex flex-col shrink-0 overflow-y-auto">
              {editing && (
                <div className="p-3 border-b border-white/5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-white/25 mb-2">Add Node</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {NODE_TYPES_CONFIG.map(({ type, emoji, color, label }) => (
                      <button key={type} onClick={() => addNode(type)}
                        className="flex flex-col items-center gap-1 p-2 glass border border-white/5 hover:border-white/15 transition-all">
                        <span style={{ color, fontSize:14 }}>{emoji}</span>
                        <span className="font-mono text-[8px] uppercase tracking-wider text-white/40">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {selectedNode && (
                <div className="p-3 flex-1">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-neon-yellow mb-2">Selected</div>
                  <div className="space-y-2">
                    <input value={selectedNode.label} disabled={!editing}
                      onChange={e => setNodes(ns => ns.map(n => n.id===selectedNode.id ? {...n,label:e.target.value} : n))}
                      className="input-dark w-full text-xs py-1.5"/>
                    <textarea value={selectedNode.description ?? ''} disabled={!editing} rows={3}
                      onChange={e => setNodes(ns => ns.map(n => n.id===selectedNode.id ? {...n,description:e.target.value} : n))}
                      placeholder="Description…" className="input-dark w-full text-xs py-1.5 resize-none"/>
                    {editing && (
                      <button onClick={() => deleteNode(selectedNode.id)}
                        className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-red-400/60 hover:text-red-400 transition-colors">
                        <Trash2 size={10}/> Delete
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex-1 relative overflow-hidden bg-grid" onClick={() => setSelected(null)}>
            <svg width="100%" height="100%" className="absolute inset-0">
              <defs>
                <pattern id="dots" width={24} height={24} patternUnits="userSpaceOnUse">
                  <circle cx={12} cy={12} r={0.8} fill="rgba(255,255,255,0.06)"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#dots)"/>
              {edges.map(e => <EdgeEl key={e.id} edge={e} nodes={nodes}/>)}
              {nodes.map(n => (
                <ArchNodeEl key={n.id} node={n} selected={selected===n.id} isEditing={editing}
                  onSelect={() => setSelected(n.id)} onDrag={dragNode} onDelete={deleteNode}/>
              ))}
            </svg>
            <div className="absolute bottom-4 left-4 glass border border-white/5 px-3 py-2">
              <div className="font-mono text-[9px] uppercase tracking-wider text-white/20 mb-1.5">Legend</div>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {NODE_TYPES_CONFIG.map(({ type, color, label }) => (
                  <div key={type} className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-sm" style={{ background:color }}/>
                    <span className="font-mono text-[8px] uppercase tracking-wider text-white/25">{label}</span>
                  </div>
                ))}
              </div>
            </div>
            {!isOwner && <div className="absolute top-4 right-4 font-mono text-[10px] text-white/15 uppercase tracking-wider">Read-only</div>}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )

  return createPortal(modal, document.body)
}