import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// Attach staff token to every request if present
api.interceptors.request.use(cfg => {
  const token = sessionStorage.getItem('staffToken')
  if (token) cfg.headers['x-staff-token'] = token
  return cfg
})

export const QueueAPI = {
  // ── Public ───────────────────────────────────────────
  joinQueue:    (data)    => api.post('/queue/join', data),
  rejoinQueue:  (token)   => api.post(`/queue/rejoin/${token}`),
  getByToken:   (token)   => api.get(`/queue/token/${token}`),
  getStats:     ()        => api.get('/queue/stats'),
  login:        (pin)     => api.post('/auth/login', { pin }),

  // ── Staff only ────────────────────────────────────────
  getActive:      ()      => api.get('/queue/active'),
  getById:        (id)    => api.get(`/queue/${id}`),
  callNext:       ()      => api.post('/queue/call-next'),
  startServing:   (id)    => api.patch(`/queue/${id}/start-serving`),
  complete:       (id)    => api.patch(`/queue/${id}/complete`),
  cancel:         (id)    => api.patch(`/queue/${id}/cancel`),
  noShow:         (id)    => api.patch(`/queue/${id}/no-show`),
  updatePriority: (id, p) => api.patch(`/queue/${id}/priority?priority=${p}`),
}
