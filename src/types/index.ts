export type RoomStatus = 'available' | 'occupied' | 'maintenance'

export interface Room {
  id: string
  name: string
  capacity: number
  location: string
  floor: number
  amenities: string[]
  status: RoomStatus
  imageIndex: number
}

export interface User {
  id: string
  name: string
  email: string
  department: string
}

export interface Reservation {
  id: string
  roomId: string
  userId: string
  title: string
  date: string
  startTime: string
  endTime: string
  status: 'confirmed' | 'cancelled' | 'pending'
  createdAt: string
}

export interface TimeSlot {
  time: string
  available: boolean
  reservationId?: string
}

export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}
