export interface Tag {
  id: number
  name: string
  color: string
}

export interface ProjectImage {
  id: number
  image: string
  caption: string
  order: number
}

export interface Project {
  id: number
  title: string
  slug: string
  short_desc: string
  content: string
  cover_image: string | null
  demo_url: string
  github_url: string
  tags: Tag[]
  images: ProjectImage[]
  status: 'live' | 'wip' | 'archived'
  featured: boolean
  views: number
  created_at: string
  updated_at: string
  owner_name: string
}

export interface Update {
  id: number
  emoji: string
  message: string
  project: number | null
  project_title: string | null
  created_at: string
}

export interface DailyProject {
  id: number
  day_number: number
  domain: 'backend' | 'frontend' | 'devops' | 'ai'
  title: string
  concept: string
  stack: string[]
  status: 'planned' | 'in_progress' | 'done' | 'skipped'
  notes: string
  github_url: string
  hours_spent: number
  date: string | null
}

export interface Skill {
  id: number
  name: string
  category: 'language' | 'framework' | 'cloud' | 'database' | 'tool' | 'other'
  level: number
  icon_url: string
  order: number
}

export interface Experience {
  id: number
  type: 'work' | 'education'
  role: string
  company: string
  location: string
  start_date: string
  end_date: string
  description: string
  order: number
}

export interface Testimonial {
  id: number
  name: string
  role: string
  avatar: string | null
  avatar_url: string
  avatar_display: string | null
  quote: string
  rating: number
  featured: boolean
  order: number
}

export interface Photo {
  id: number
  image: string
  caption: string
  category: 'profile' | 'work' | 'speaking' | 'travel' | 'other'
  order: number
}

export interface FailedProject {
  id: number
  title: string
  year: string
  what_failed: string
  what_learned: string
  lesson_tag: 'planning'|'technical'|'team'|'scope'|'timing'|'technology'
  stack: string[]
  order: number
  created_at: string
}

export interface LearningItem {
  id: number
  title: string
  source: 'manual'|'notion'|'youtube'|'book'|'course'|'article'
  url: string
  progress: number
  emoji: string
  is_active: boolean
  started_at: string | null
  order: number
  updated_at: string
}

export interface GuestbookEntry {
  id: number
  name: string
  role: string
  message: string
  avatar_url: string
  website: string
  approved: boolean
  pinned: boolean
  created_at: string
}

export interface DayTimelineItem {
  id: number
  time: string
  title: string
  description: string
  emoji: string
  color: string
  order: number
}

export interface ArchitectureNode {
  id: string
  type?: string
  position: { x: number; y: number }
  data: { label: string; description?: string; type?: string }
  style?: Record<string, string | number>
}

export interface ArchitectureEdge {
  id: string
  source: string
  target: string
  label?: string
  type?: string
  animated?: boolean
}

export interface ArchitectureDiagram {
  id: number
  project: number
  title: string
  description: string
  nodes: ArchitectureNode[]
  edges: ArchitectureEdge[]
  updated_at: string
}

export interface FailedProject {
  id: number
  title: string
  year: string
  what_it_was: string
  what_went_wrong: string
  what_i_learned: string
  tech_stack: string[]
  emoji: string
  order: number
}

export interface LearningItem {
  id: number
  title: string
  resource_type: 'course' | 'book' | 'video' | 'docs' | 'project' | 'other'
  source: string
  url: string
  progress: number
  status: 'active' | 'paused' | 'completed'
  started_at: string | null
  notes: string
  order: number
}

export interface GuestbookEntry {
  id: number
  name: string
  role: string
  message: string
  emoji: string
  approved: boolean
  pinned: boolean
  created_at: string
}

export interface DayTimelineItem {
  id: number
  time: string
  title: string
  description: string
  emoji: string
  category: 'morning' | 'work' | 'break' | 'learning' | 'evening' | 'other'
  order: number
}
