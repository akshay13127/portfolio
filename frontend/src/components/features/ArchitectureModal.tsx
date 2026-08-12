import { useState, useCallback, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation } from '@tanstack/react-query'
import { X, Save, Trash2, Layout, GitBranch, Database,
         Globe, Server, Cpu, Cloud, Shield, Zap } from 'lucide-react'
import { architectureApi } from '@/lib/api'
import type { Project } from '@/types'

// ── Node type definitions ─────────────────────────────────────────────────────
const NODE_TYPES_CONFIG = [
  { type: 'client',   icon: Globe,    color: '#7eb3ff', label: 'Client'   },
  { type: 'api',      icon: Server,   color: '#FF2D20', label: 'API'      },
  { type: 'service',  icon: Cpu,      color: '#FFBE0B', label: 'Service'  },
  { type: 'db',       icon: Database, color: '#34d399', label: 'Database' },
  { type: 'cache',    icon: Zap,      color: '#c084fc', label: 'Cache'    },
  { type: 'cloud',    icon: Cloud,    color: '#fb923c', label: 'Cloud'    },
  { type: 'auth',     icon: Shield,   color: '#f472b6', label: 'Auth'     },
  { type: 'queue',    icon: GitBranch,color: '#a3e635', label: 'Queue'    },
]

interface ArchNode {
  id: string
  type: string
  label: string
  x: number
  y: number
  description?: string
}

interface ArchEdge {
  id: string
  from: string
  to: string
  label?: string
}

// Default templates per project type
const DEFAULT_ARCHITECTURES: Record<string, { nodes: ArchNode[]; edges: ArchEdge[] }> = {
  default: {
    nodes: [
      { id: 'n1', type: 'client',  label: 'React Frontend', x: 60,  y: 140, description: 'Vite + TypeScript + TanStack Query' },
      { id: 'n2', type: 'api',     label: 'Django REST API',x: 280, y: 140, description: 'DRF + SimpleJWT Authentication' },
      { id: 'n3', type: 'db',      label: 'PostgreSQL',     x: 500, y: 80,  description: 'Primary data store' },
      { id: 'n4', type: 'cache',   label: 'Redis',          x: 500, y: 200, description: 'Caching + Sessions' },
      { id: 'n5', type: 'cloud',   label: 'AWS S3',         x: 280, y: 300, description: 'Static assets + Media' },
      { id: 'n6', type: 'auth',    label: 'GitHub OAuth',   x: 60,  y: 300, description: 'JWT token exchange' },
    ],
    edges: [
      { id: 'e1', from: 'n1', to: 'n2', label: 'REST / JWT' },
      { id: 'e2', from: 'n2', to: 'n3', label: 'ORM queries' },
      { id: 'e3', from: 'n2', to: 'n4', label: 'Cache hits' },
      { id: 'e4', from: 'n2', to: 'n5', label: 'Upload' },
      { id: 'e5', from: 'n6', to: 'n1', label: 'Token' },
    ],
  },
}

// ── Node component ────────────────────────────────────────────────────────────
function ArchNodeComponent({ node, selected, onSelect, onDrag, onDelete, isEditing }: {
  node: ArchNode; selected: boolean; onSelect: () => void
  onDrag: (id: string, x: number, y: number) => void
  onDelete: (id: string) => void; isEditing: boolean
}) {
  const cfg = NODE_TYPES_CONFIG.find(t => t.type === node.type) ?? NODE_TYPES_CONFIG[1]
  const { Icon, color } = cfg
  const [dragging, setDragging] = useState(false)
  const [startPos, setStartPos] = useState({ mx: 0, my: 0, nx: 0, ny: 0 })

  const onMouseDown = (e: React.MouseEvent) => {
    if (!isEditing) return
    e.stopPropagation()
    setDragging(true)
    setStartPos({ mx: e.clientX, my: e.clientY, nx: node.x, ny: node.y })
    onSelect()
  }

  useEffect(() => {
    if (!dragging) return
    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - startPos.mx
      const dy = e.clientY - startPos.my
      onDrag(node.id, startPos.nx + dx, startPos.ny + dy)
    }
    const onUp = () => setDragging(false)
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
  }, [dragging, startPos, node.id, onDrag])

  return (
    <g transform={`translate(${node.x}, ${node.y})`}
       onMouseDown={onMouseDown} onClick={e => { e.stopPropagation(); onSelect() }}
       style={{ cursor: isEditing ? 'grab' : 'pointer' }}>
      {/* Glow */}
      {selected && (
        <rect x={-2} y={-2} width={124} height={64} rx={6}
          fill="none" stroke={color} strokeWidth={2} opacity={0.5} />
      )}
      {/* Card */}
      <rect x={0} y={0} width={120} height={60} rx={4}
        fill="rgba(13,17,23,0.9)" stroke={selected ? color : 'rgba(255,255,255,0.08)'}
        strokeWidth={selected ? 1.5 : 1} />
      {/* Color bar */}
      <rect x={0} y={0} width={4} height={60} rx={2} fill={color} />
      {/* Icon bg */}
      <rect x={12} y={18} width={24} height={24} rx={3} fill={`${color}18`} />
      {/* Render a simple shape instead of React component in SVG */}
      <text x={24} y={31} textAnchor="middle" dominantBaseline="middle" fontSize={12} fill={color}>
        {node.type === 'db' ? '🗄' : node.type === 'cache' ? '⚡' : node.type === 'cloud' ? '☁' :
         node.type === 'auth' ? '🔒' : node.type === 'queue' ? '↔' : node.type === 'client' ? '🌐' :
         node.type === 'service' ? '⚙' : '🖥'}
      </text>
      {/* Label */}
      <text x={46} y={26} fontSize={9} fill="white" fontFamily="DM Mono" fontWeight={500}
        style={{ letterSpacing: '0.02em' }}>
        {node.label.length > 12 ? node.label.slice(0, 12) + '…' : node.label}
      </text>
      {/* Type */}
      <text x={46} y={40} fontSize={8} fill={color} fontFamily="DM Mono"
        style={{ textTransform: 'uppercase', letterSpacing: '0.1em' }}>
        {node.type.toUpperCase()}
      </text>
      {/* Delete button */}
      {selected && isEditing && (
        <g onClick={e => { e.stopPropagation(); onDelete(node.id) }} style={{ cursor: 'pointer' }}>
          <circle cx={116} cy={4} r={7} fill="#FF2D20" />
          <text x={116} y={5} textAnchor="middle" dominantBaseline="middle" fontSize={10} fill="white">×</text>
        </g>
      )}
    </g>
  )
}

// ── Edge component ────────────────────────────────────────────────────────────
function EdgeComponent({ edge, nodes }: { edge: ArchEdge; nodes: ArchNode[] }) {
  const from = nodes.find(n => n.id === edge.from)
  const to   = nodes.find(n => n.id === edge.to)
  if (!from || !to) return null

  const x1 = from.x + 120; const y1 = from.y + 30
  const x2 = to.x;          const y2 = to.y + 30
  const mx = (x1 + x2) / 2

  return (
    <g>
      <defs>
        <marker id={`arrow-${edge.id}`} viewBox="0 0 10 10" refX={9} refY={5}
          markerWidth={6} markerHeight={6} orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(255,255,255,0.2)" />
        </marker>
      </defs>
      <path d={`M ${x1},${y1} C ${mx},${y1} ${mx},${y2} ${x2},${y2}`}
        fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={1.5}
        markerEnd={`url(#arrow-${edge.id})`} strokeDasharray="4,2" />
      {edge.label && (
        <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 8}
          textAnchor="middle" fontSize={8} fill="rgba(255,255,255,0.35)" fontFamily="DM Mono">
          {edge.label}
        </text>
      )}
    </g>
  )
}

// ── Main modal ────────────────────────────────────────────────────────────────
interface Props {
  project: Project
  onClose: () => void
  isOwner?: boolean
}

export function ArchitectureModal({ project, onClose, isOwner = false }: Props) {
  const [nodes, setNodes] = useState<ArchNode[]>(() => {
    try {
      const saved = project.architecture_nodes as ArchNode[]
      return saved?.length > 0 ? saved : DEFAULT_ARCHITECTURES.default.nodes
    } catch { return DEFAULT_ARCHITECTURES.default.nodes }
  })

  const [edges, setEdges] = useState<ArchEdge[]>(() => {
    try {
      const saved = project.architecture_edges as ArchEdge[]
      return saved?.length > 0 ? saved : DEFAULT_ARCHITECTURES.default.edges
    } catch { return DEFAULT_ARCHITECTURES.default.edges }
  })

  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [isEditing, setIsEditing]       = useState(false)
  const [saved, setSaved]               = useState(false)

  const saveMutation = useMutation({
    mutationFn: () => architectureApi.save(project.slug, nodes as object[], edges as object[]),
    onSuccess: () => { setSaved(true); setTimeout(() => setSaved(false), 2000) },
  })

  const addNode = (type: string) => {
    const cfg = NODE_TYPES_CONFIG.find(t => t.type === type)!
    const newNode: ArchNode = {
      id:    `n${Date.now()}`,
      type,
      label: cfg.label,
      x:     Math.random() * 300 + 100,
      y:     Math.random() * 200 + 80,
    }
    setNodes(ns => [...ns, newNode])
  }

  const dragNode = useCallback((id: string, x: number, y: number) => {
    setNodes(ns => ns.map(n => n.id === id ? { ...n, x, y } : n))
  }, [])

  const deleteNode = (id: string) => {
    setNodes(ns => ns.filter(n => n.id !== id))
    setEdges(es => es.filter(e => e.from !== id && e.to !== id))
    setSelectedNode(null)
  }

  const selectedNodeData = nodes.find(n => n.id === selectedNode)

  const modalContent = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-5xl glass border border-white/8 overflow-hidden flex flex-col"
        style={{ height: '85vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Layout size={14} className="text-neon-red" />
              <span className="font-mono text-xs uppercase tracking-wider text-neon-red">Architecture</span>
            </div>
            <h2 className="font-display text-xl tracking-wide">{project.title}</h2>
          </div>
          <div className="flex items-center gap-3">
            {isOwner && (
              <>
                <button onClick={() => setIsEditing(e => !e)}
                  className={`font-mono text-xs uppercase tracking-wider px-4 py-2 border transition-all ${
                    isEditing ? 'border-neon-yellow text-neon-yellow bg-yellow-500/10' : 'border-white/10 text-white/40 hover:border-white/20'
                  }`}>
                  {isEditing ? 'Editing' : 'Edit Mode'}
                </button>
                <button onClick={() => saveMutation.mutate()}
                  disabled={saveMutation.isPending}
                  className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider px-4 py-2 bg-neon-red text-white hover:bg-red-600 transition-all disabled:opacity-40">
                  <Save size={12} />
                  {saved ? '✓ Saved' : saveMutation.isPending ? 'Saving…' : 'Save'}
                </button>
              </>
            )}
            <button onClick={onClose} className="p-2 text-white/30 hover:text-white transition-colors">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Sidebar — node palette (edit mode) + selected node info */}
          {isOwner && (
            <div className="w-48 border-r border-white/5 flex flex-col shrink-0">
              {isEditing && (
                <div className="p-3 border-b border-white/5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-white/25 mb-2">Add Node</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {NODE_TYPES_CONFIG.map(({ type, icon: Icon, color, label }) => (
                      <button key={type} onClick={() => addNode(type)}
                        className="flex flex-col items-center gap-1 p-2 glass border border-white/5 hover:border-white/15 transition-all">
                        <Icon size={12} style={{ color }} />
                        <span className="font-mono text-[8px] uppercase tracking-wider text-white/40">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {selectedNodeData && (
                <div className="p-3 flex-1">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-neon-yellow mb-2">Selected</div>
                  <div className="space-y-2">
                    <input value={selectedNodeData.label}
                      onChange={e => setNodes(ns => ns.map(n => n.id === selectedNodeData.id ? { ...n, label: e.target.value } : n))}
                      className="input-dark w-full text-xs py-1.5" disabled={!isEditing} />
                    <textarea value={selectedNodeData.description ?? ''}
                      onChange={e => setNodes(ns => ns.map(n => n.id === selectedNodeData.id ? { ...n, description: e.target.value } : n))}
                      placeholder="Description..." rows={3}
                      className="input-dark w-full text-xs py-1.5 resize-none" disabled={!isEditing} />
                    {isEditing && (
                      <button onClick={() => deleteNode(selectedNodeData.id)}
                        className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-red-400/60 hover:text-red-400 transition-colors">
                        <Trash2 size={10} /> Delete
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Canvas */}
          <div className="flex-1 relative overflow-hidden bg-grid" onClick={() => setSelectedNode(null)}>
            <svg width="100%" height="100%" className="absolute inset-0">
              {/* Grid dots */}
              <defs>
                <pattern id="dots" width={24} height={24} patternUnits="userSpaceOnUse">
                  <circle cx={12} cy={12} r={0.8} fill="rgba(255,255,255,0.06)" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#dots)" />

              {/* Edges */}
              {edges.map(edge => (
                <EdgeComponent key={edge.id} edge={edge} nodes={nodes} />
              ))}

              {/* Nodes */}
              {nodes.map((node, i) => (
                <ArchNodeComponent key={node.id} node={node}
                  selected={selectedNode === node.id}
                  isEditing={isEditing}
                  onSelect={() => setSelectedNode(node.id)}
                  onDrag={dragNode}
                  onDelete={deleteNode} />
              ))}
            </svg>

            {/* Legend */}
            <div className="absolute bottom-4 left-4 glass border border-white/5 px-3 py-2">
              <div className="font-mono text-[9px] uppercase tracking-wider text-white/20 mb-1.5">Legend</div>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {NODE_TYPES_CONFIG.map(({ type, color, label }) => (
                  <div key={type} className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-sm" style={{ background: color }} />
                    <span className="font-mono text-[8px] uppercase tracking-wider text-white/25">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Edit hint */}
            {!isOwner && (
              <div className="absolute top-4 right-4 font-mono text-[10px] text-white/15 uppercase tracking-wider">
                Read-only view
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
  return createPortal(modalContent, document.body)
}

// ── Trigger button for ProjectCard ────────────────────────────────────────────
export function ArchitectureButton({ project, isOwner = false }: { project: Project; isOwner?: boolean }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={e => { e.preventDefault(); e.stopPropagation(); setOpen(true) }}
        className="flex items-center gap-1.5 p-2 border border-white/5 text-white/40
                   hover:text-neon-yellow hover:border-yellow-500/30 transition-all"
        title="View Architecture"
      >
        <Layout size={13} />
      </button>

      <AnimatePresence>
        {open && (
          <ArchitectureModal project={project} onClose={() => setOpen(false)} isOwner={isOwner} />
        )}
      </AnimatePresence>
    </>
  )
}