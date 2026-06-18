import { Room, Reservation, User, ApiResponse } from '@/types'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

async function fetchApi<T>(path: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: 'Erro desconhecido' }))
      return { error: err.message || `HTTP ${res.status}` }
    }
    const data = await res.json()
    return { data }
  } catch {
    return { error: 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.' }
  }
}

// --- Salas ---
export const roomsApi = {
  list: () => fetchApi<Room[]>('/salas'),
  get: (id: string) => fetchApi<Room>(`/salas/${id}`),
  create: (body: Omit<Room, 'id'>) =>
    fetchApi<Room>('/salas', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Room>) =>
    fetchApi<Room>(`/salas/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id: string) => fetchApi<void>(`/salas/${id}`, { method: 'DELETE' }),
}

// --- Reservas ---
export const reservationsApi = {
  list: () => fetchApi<Reservation[]>('/reservas'),
  listByRoom: (roomId: string) => fetchApi<Reservation[]>(`/reservas?sala=${roomId}`),
  listByUser: (userId: string) => fetchApi<Reservation[]>(`/reservas?usuario=${userId}`),
  get: (id: string) => fetchApi<Reservation>(`/reservas/${id}`),
  create: (body: Omit<Reservation, 'id' | 'createdAt' | 'status'>) =>
    fetchApi<Reservation>('/reservas', { method: 'POST', body: JSON.stringify(body) }),
  cancel: (id: string) =>
    fetchApi<Reservation>(`/reservas/${id}/cancelar`, { method: 'PATCH' }),
}

// --- Usuários ---
export const usersApi = {
  list: () => fetchApi<User[]>('/usuarios'),
  get: (id: string) => fetchApi<User>(`/usuarios/${id}`),
  create: (body: Omit<User, 'id'>) =>
    fetchApi<User>('/usuarios', { method: 'POST', body: JSON.stringify(body) }),
}
