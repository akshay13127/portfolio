import axios from 'axios'

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export const api = axios.create({ baseURL: BASE })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const originalReq = err.config
    if (err.response?.status === 401 && !originalReq._retry) {
      originalReq._retry = true
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const { data } = await axios.post(`${BASE}/auth/refresh/`, { refresh })
          localStorage.setItem('access_token', data.access)
          originalReq.headers.Authorization = `Bearer ${data.access}`
          return api.request(originalReq)
        } catch {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          window.location.href = '/?auth_error=session_expired'
        }
      }
    }
    return Promise.reject(err)
  }
)

export const authApi = {
  loginUrl: () => `${BASE}/auth/github/`,
  me:       () => api.get('/auth/me/'),
  refresh:  (refresh: string) => api.post('/auth/refresh/', { refresh }),
}

export const projectsApi = {
  list:   (params?: Record<string, string>) => api.get('/api/projects/', { params }),
  get:    (slug: string) => api.get(`/api/projects/${slug}/`),
  create: (fd: FormData) => api.post('/api/projects/', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (slug: string, fd: FormData) => api.patch(`/api/projects/${slug}/`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (slug: string) => api.delete(`/api/projects/${slug}/`),
}

export const tagsApi = {
  list:   () => api.get('/api/tags/'),
  create: (data: { name: string; color: string }) => api.post('/api/tags/', data),
  delete: (id: number) => api.delete(`/api/tags/${id}/`),
}

export const updatesApi = {
  list:   () => api.get('/api/updates/'),
  create: (data: { emoji: string; message: string; project?: number | null }) => api.post('/api/updates/', data),
  delete: (id: number) => api.delete(`/api/updates/${id}/`),
}

export const trackerApi = {
  list:   () => api.get('/api/tracker/daily/'),
  create: (data: object) => api.post('/api/tracker/daily/', data),
  update: (id: number, data: object) => api.patch(`/api/tracker/daily/${id}/`, data),
}

export const skillsApi = {
  list:   () => api.get('/api/skills/'),
  create: (data: object) => api.post('/api/skills/', data),
  update: (id: number, data: object) => api.patch(`/api/skills/${id}/`, data),
  delete: (id: number) => api.delete(`/api/skills/${id}/`),
}

export const experienceApi = {
  list:   (type?: string) => api.get('/api/experiences/', { params: type ? { type } : {} }),
  create: (data: object) => api.post('/api/experiences/', data),
  update: (id: number, data: object) => api.patch(`/api/experiences/${id}/`, data),
  delete: (id: number) => api.delete(`/api/experiences/${id}/`),
}

export const testimonialsApi = {
  list:   (featured?: boolean) => api.get('/api/testimonials/', { params: featured ? { featured: 'true' } : {} }),
  create: (fd: FormData) => api.post('/api/testimonials/', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: number, fd: FormData) => api.patch(`/api/testimonials/${id}/`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id: number) => api.delete(`/api/testimonials/${id}/`),
}

export const photosApi = {
  list:   (category?: string) => api.get('/api/photos/', { params: category ? { category } : {} }),
  create: (fd: FormData) => api.post('/api/photos/', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id: number) => api.delete(`/api/photos/${id}/`),
}

export const failedProjectsApi = {
  list:   () => api.get('/api/failed-projects/'),
  create: (data: object) => api.post('/api/failed-projects/', data),
  update: (id: number, data: object) => api.patch(`/api/failed-projects/${id}/`, data),
  delete: (id: number) => api.delete(`/api/failed-projects/${id}/`),
}

export const learningApi = {
  list:   (status?: string) => api.get('/api/learning/', { params: status ? { status } : {} }),
  create: (data: object) => api.post('/api/learning/', data),
  update: (id: number, data: object) => api.patch(`/api/learning/${id}/`, data),
  delete: (id: number) => api.delete(`/api/learning/${id}/`),
}

export const guestbookApi = {
  list:    () => api.get('/api/guestbook/'),
  create:  (data: object) => api.post('/api/guestbook/', data),
  approve: (id: number) => api.post(`/api/guestbook/${id}/approve/`),
  pin:     (id: number) => api.post(`/api/guestbook/${id}/pin/`),
  delete:  (id: number) => api.delete(`/api/guestbook/${id}/`),
}

export const dayTimelineApi = {
  list:   () => api.get('/api/day-timeline/'),
  create: (data: object) => api.post('/api/day-timeline/', data),
  update: (id: number, data: object) => api.patch(`/api/day-timeline/${id}/`, data),
  delete: (id: number) => api.delete(`/api/day-timeline/${id}/`),
}

export const architectureApi = {
  save: (slug: string, nodes: object[], edges: object[]) => {
    const fd = new FormData()
    fd.append('architecture_nodes', JSON.stringify(nodes))
    fd.append('architecture_edges', JSON.stringify(edges))
    return api.patch(`/api/projects/${slug}/`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
}
