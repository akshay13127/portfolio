import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { X, Layout, Plus, Save, Trash2, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react'
import { architectureApi } from '@/lib/api'
import { useAuthStore } from '@/store/auth'
import type { ArchitectureDiagram, ArchitectureNode, ArchitectureEdge } from '@/types'

// ── Node type colors ───────────────────────────────────────────────────────────
const NODE_TYPES: Record<string, { bg: string; border: string; text: string; label: string }> = {
  client:   { bg: '#0F172A', border: '#60a5fa', text: '#60a5fa', label: 'Client' },
  api:      { bg: '#0F172A', border: '#FF2D20', text: '#FF2D20', label: 'API Gateway' },
  service:  { bg: '#0F172A', border: '#FFBE0B', text: '#FFBE0B', label: 'Service' },
  database: { bg: '#0F172A', border: '#34d399', text: '#34d399', label: 'Database' },
  cache:    { bg: '#0F172A', border: '#a855f7', text: '#a855f7', label: 'Cache' },
  queue:    { bg: '#0F172A', border: '#fb923c', text: '#fb923c', label: 'Queue' },
  external: { bg: '#0F172A', border: '#9ca3af', text: '#9ca3af', label: 'External' },
}

// Default diagrams for projects until custom ones are saved
const DEFAULT_DIAGRAMS: Record<string, { nodes: ArchitectureNode[]; edges: ArchitectureEdge[] }> = {
  default: {
    nodes: [
      { id: 'client',   type: 'client',   position: { x: 50,  y: 150 }, data: { label: 'React Frontend',     type: 'client',   description: 'Vite + TypeScript + Tailwind' } },
      { id: 'gateway',  type: 'api',      position: { x: 280, y: 150 }, data: { label: 'API Gateway',         type: 'api',      description: 'Django REST Framework' } },
      { id: 'auth',     type: 'service',  position: { x: 510, y: 50  }, data: { label: 'Auth Service',        type: 'service',  description: 'JWT + GitHub OAuth' } },
      { id: 'projects', type: 'service',  position: { x: 510, y: 200 }, data: { label: 'Projects Service',    type: 'service',  description: 'CRUD + Search + Filters' } },
      { id: 'db',       type: 'database', position: { x: 740, y: 150 }, data: { label: 'PostgreSQL',          type: 'database', description: 'Primary data store' } },
      { id: 'cache',    type: 'cache',    position: { x: 740, y: 50  }, data: { label: 'Redis Cache',         type: 'cache',    description: 'Session + query cache' } },
      { id: 'cdn',      type: 'external', position: { x: 280, y: 300 }, data: { label: 'Cloudinary CDN',      type: 'external', description: 'Image storage + delivery' } },
    ],
    edges: [
      { id: 'e1', source: 'client',   target: 'gateway',  label: 'HTTPS',       animated: true },
      { id: 'e2', source: 'gateway',  target: 'auth',     label: 'JWT validate' },
      { id: 'e3', source: 'gateway',  target: 'projects', label: 'REST calls' },
      { id: 'e4', source: 'projects', target: 'db',       label: 'SQL queries' },
      { id: 'e5', source: 'auth',     target: 'cache',    label: 'Session' },
      { id: 'e6', source: 'client',   target: 'cdn',      label: 'Images',      animated: true },
    ],
  },
}

// ── Simplified canvas renderer (no external deps) ─────────────────────────────
function ArchCanvas({
  nodes, edges, editable, onNodeMove, onAddNode, onDeleteNode,
}: {
  nodes: ArchitectureNode[]
  edges: ArchitectureEdge[]
  editable: boolean
  onNodeMove?: (id: string, pos: { x: number; y: number }) => void
  onAddNode?: (type: string) => void
  onDeleteNode?: (id: string) => void
}) {
  const [dragging, setDragging] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })

  // Simple SVG-based arrows between nodes
  const getNodeCenter = (id: string) => {
    const node = nodes.find(n => n.id === id)
    if (!node) return { x: 0, y: 0 }
    return { x: node.position.x + 80 + pan.x, y: node.position.y + 36 + pan.y }
  }

  const startDrag = (e: React.MouseEvent, id: string) => {
    if (!editable) return
    const node = nodes.find(n => n.id === id)!
    setDragging(id)
    setDragOffset({ x: e.clientX - node.position.x, y: e.clientY - node.position.y })
    e.stopPropagation()
  }

  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragging || !onNodeMove) return
    onNodeMove(dragging, { x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y })
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-dark-base bg-grid select-none"
      onMouseMove={onMouseMove}
      onMouseUp={() => setDragging(null)}
    >
      {/* Zoom controls */}
      <div className="absolute top-3 right-3 flex flex-col gap-1 z-10">
        <button onClick={() => setZoom(z => Math.min(z + 0.2, 2))}
          className="glass border border-white/10 p-2 text-white/40 hover:text-white transition-colors">
          <ZoomIn size={14} />
        </button>
        <button onClick={() => setZoom(z => Math.max(z - 0.2, 0.4))}
          className="glass border border-white/10 p-2 text-white/40 hover:text-white transition-colors">
          <ZoomOut size={14} />
        </button>
        <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }) }}
          className="glass border border-white/10 p-2 text-white/40 hover:text-white transition-colors">
          <Maximize2 size={14} />
        </button>
      </div>

      <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top left', position: 'relative', width: '100%', height: '100%' }}>
        {/* SVG edges layer */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ overflow: 'visible' }}>
          <defs>
            <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L8,3 z" fill="rgba(255,255,255,0.2)" />
            </marker>
            <marker id="arrow-animated" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L8,3 z" fill="#FF2D20" opacity="0.6" />
            </marker>
          </defs>
          {edges.map(edge => {
            const from = getNodeCenter(edge.source)
            const to   = getNodeCenter(edge.target)
            const mx   = (from.x + to.x) / 2
            const my   = (from.y + to.y) / 2
            return (
              <g key={edge.id}>
                <path
                  d={`M ${from.x} ${from.y} Q ${mx} ${from.y} ${to.x} ${to.y}`}
                  fill="none"
                  stroke={edge.animated ? 'rgba(255,45,32,0.5)' : 'rgba(255,255,255,0.1)'}
                  strokeWidth={edge.animated ? 2 : 1}
                  strokeDasharray={edge.animated ? '6 3' : undefined}
                  markerEnd={`url(#${edge.animated ? 'arrow-animated' : 'arrow'})`}
                />
                {edge.label && (
                  <text x={mx} y={my - 8} textAnchor="middle"
                    fontSize="10" fill="rgba(255,255,255,0.3)"
                    fontFamily="DM Mono, monospace">
                    {edge.label}
                  </text>
                )}
              </g>
            )
          })}
        </svg>

        {/* Nodes */}
        {nodes.map(node => {
          const nt = NODE_TYPES[node.data.type ?? 'service'] ?? NODE_TYPES.service
          return (
            <motion.div
              key={node.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`absolute min-w-[160px] ${editable ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
              style={{ left: node.position.x + pan.x, top: node.position.y + pan.y }}
              onMouseDown={e => startDrag(e, node.id)}
            >
              <div
                className="px-4 py-3 rounded-sm relative"
                style={{
                  background: nt.bg,
                  border: `1px solid ${nt.border}40`,
                  boxShadow: dragging === node.id ? `0 0 20px ${nt.border}40` : undefined,
                }}
              >
                {/* Type badge */}
                <div className="font-mono text-[9px] uppercase tracking-wider mb-1"
                  style={{ color: nt.text }}>
                  {nt.label}
                </div>
                {/* Node label */}
                <div className="font-mono text-xs text-white font-medium">{node.data.label}</div>
                {/* Description */}
                {node.data.description && (
                  <div className="font-mono text-[9px] text-white/30 mt-0.5">{node.data.description}</div>
                )}
                {/* Delete button for owner */}
                {editable && onDeleteNode && (
                  <button
                    onMouseDown={e => { e.stopPropagation(); onDeleteNode(node.id) }}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity"
                  >
                    <X size={10} className="text-white" />
                  </button>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Add node toolbar for owner */}
      {editable && onAddNode && (
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5 z-10">
          {Object.entries(NODE_TYPES).map(([type, cfg]) => (
            <button key={type} onClick={() => onAddNode(type)}
              className="flex items-center gap-1.5 glass border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors hover:scale-105"
              style={{ borderColor: `${cfg.border}30`, color: cfg.text }}>
              <Plus size={9} /> {cfg.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}


// ── Main Modal component ───────────────────────────────────────────────────────
interface Props {
  projectSlug: string
  projectTitle: string
  onClose: () => void
}

export function ArchitectureModal({ projectSlug, projectTitle, onClose }: Props) {
  const { user } = useAuthStore()
  const qc = useQueryClient()
  const isOwner = !!user?.is_owner
  const [nodes, setNodes] = useState<ArchitectureNode[]>([])
  const [edges, setEdges] = useState<ArchitectureEdge[]>([])
  const [diagramId, setDiagramId] = useState<number | null>(null)
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState('System Architecture')

  const { data: diagram, isLoading } = useQuery<ArchitectureDiagram | null>({
    queryKey: ['architecture', projectSlug],
    queryFn: async () => {
      try {
        const { data } = await architectureApi.getByProject(projectSlug)
        return data
      } catch {
        return null
      }
    },
  })

  useEffect(() => {
    if (diagram) {
      setNodes(diagram.nodes.length > 0 ? diagram.nodes : DEFAULT_DIAGRAMS.default.nodes)
      setEdges(diagram.edges.length > 0 ? diagram.edges : DEFAULT_DIAGRAMS.default.edges)
      setDiagramId(diagram.id)
      setTitle(diagram.title)
    } else {
      setNodes(DEFAULT_DIAGRAMS.default.nodes)
      setEdges(DEFAULT_DIAGRAMS.default.edges)
    }
  }, [diagram])

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = { title, nodes, edges }
      if (diagramId) return architectureApi.update(diagramId, payload)
      return architectureApi.create({ ...payload, project: projectSlug })
    },
    onSuccess: (res) => {
      if (!diagramId) setDiagramId(res.data.id)
      qc.invalidateQueries({ queryKey: ['architecture', projectSlug] })
      setEditing(false)
    },
  })

  const moveNode = useCallback((id: string, pos: { x: number; y: number }) => {
    setNodes(ns => ns.map(n => n.id === id ? { ...n, position: pos } : n))
  }, [])

  const addNode = useCallback((type: string) => {
    const nt = NODE_TYPES[type]
    const newNode: ArchitectureNode = {
      id: `node-${Date.now()}`,
      type,
      position: { x: 200 + Math.random() * 200, y: 100 + Math.random() * 200 },
      data: { label: nt.label, type, description: 'New component' },
    }
    setNodes(ns => [...ns, newNode])
  }, [])

  const deleteNode = useCallback((id: string) => {
    setNodes(ns => ns.filter(n => n.id !== id))
    setEdges(es => es.filter(e => e.source !== id && e.target !== id))
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-6xl h-[85vh] glass border border-white/8 flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-3">
            <Layout size={16} className="text-neon-yellow" />
            <div>
              <h2 className="font-display text-xl tracking-wide text-white">{title}</h2>
              <p className="font-mono text-[10px] text-white/30">{projectTitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isOwner && (
              <>
                {editing ? (
                  <>
                    <button onClick={() => setEditing(false)}
                      className="font-mono text-xs uppercase tracking-wider px-4 py-2 border border-white/10 text-white/40 hover:text-white transition-all">
                      Cancel
                    </button>
                    <button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}
                      className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider px-4 py-2 bg-neon-yellow text-dark-base hover:opacity-90 transition-all">
                      <Save size={12} /> {saveMutation.isPending ? 'Saving…' : 'Save'}
                    </button>
                  </>
                ) : (
                  <button onClick={() => setEditing(true)}
                    className="font-mono text-xs uppercase tracking-wider px-4 py-2 border border-neon-yellow/30 text-neon-yellow hover:bg-yellow-500/10 transition-all">
                    Edit Diagram
                  </button>
                )}
              </>
            )}
            <button onClick={onClose} className="p-2 text-white/30 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex gap-4 px-6 py-2.5 border-b border-white/5 overflow-x-auto shrink-0">
          {Object.entries(NODE_TYPES).map(([, cfg]) => (
            <div key={cfg.label} className="flex items-center gap-1.5 shrink-0">
              <div className="w-2 h-2 rounded-sm" style={{ background: cfg.border }} />
              <span className="font-mono text-[10px] text-white/30">{cfg.label}</span>
            </div>
          ))}
          <div className="flex items-center gap-1.5 ml-4 shrink-0">
            <div className="w-8 h-px border-t-2 border-dashed border-red-500/60" />
            <span className="font-mono text-[10px] text-white/30">Real-time flow</span>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-8 h-8 border-2 border-neon-yellow border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <ArchCanvas
              nodes={nodes}
              edges={edges}
              editable={editing}
              onNodeMove={editing ? moveNode : undefined}
              onAddNode={editing ? addNode : undefined}
              onDeleteNode={editing ? deleteNode : undefined}
            />
          )}
        </div>

        {/* Edit hint */}
        {editing && (
          <div className="px-6 py-3 border-t border-white/5 font-mono text-[10px] text-white/25 shrink-0">
            Drag nodes to reposition • Click type buttons to add components • Hover node to delete
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
