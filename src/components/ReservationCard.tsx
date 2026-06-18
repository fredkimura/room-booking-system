'use client'

import { Clock, Calendar, MapPin, User, X } from 'lucide-react'
import { Reservation, Room, User as UserType } from '@/types'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import clsx from 'clsx'

interface ReservationCardProps {
  reservation: Reservation
  room?: Room
  user?: UserType
  onCancel?: (id: string) => void
  compact?: boolean
}

const statusLabel: Record<string, string> = {
  confirmed: 'confirmada',
  cancelled: 'cancelada',
  pending: 'pendente',
}

export function ReservationCard({ reservation, room, user, onCancel, compact }: ReservationCardProps) {
  const dateObj = new Date(reservation.date + 'T12:00:00')
  const formattedDate = format(dateObj, "dd 'de' MMMM", { locale: ptBR })
  const isToday = reservation.date === new Date().toISOString().split('T')[0]

  return (
    <div className={clsx(
      'card p-4 relative',
      reservation.status === 'cancelled' && 'opacity-50',
    )}>
      {/* Left accent */}
      <div className={clsx(
        'absolute left-0 top-0 bottom-0 w-0.5',
        reservation.status === 'confirmed' && 'bg-sage',
        reservation.status === 'cancelled' && 'bg-ink-200',
        reservation.status === 'pending' && 'bg-amber',
      )} />

      <div className="pl-2">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="font-body font-semibold text-sm text-ink">{reservation.title}</h3>
            {!compact && user && (
              <div className="flex items-center gap-1 mt-0.5">
                <User size={11} className="text-ink-300" />
                <span className="text-xs text-ink-400 font-mono">{user.name}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className={clsx(
              'text-xs font-mono px-2 py-0.5 border',
              reservation.status === 'confirmed' && 'badge-available',
              reservation.status === 'cancelled' && 'bg-ink-50 text-ink-300 border-ink-100',
              reservation.status === 'pending' && 'badge-maintenance',
            )}>
              {statusLabel[reservation.status]}
            </span>
            {onCancel && reservation.status === 'confirmed' && (
              <button
                onClick={() => onCancel(reservation.id)}
                className="text-ink-300 hover:text-rust transition-colors p-0.5"
                title="Cancelar reserva"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 text-ink-400">
            <Calendar size={11} />
            <span className="text-xs font-mono">{isToday ? 'Hoje' : formattedDate}</span>
          </div>
          <div className="flex items-center gap-1 text-ink-400">
            <Clock size={11} />
            <span className="text-xs font-mono">{reservation.startTime} – {reservation.endTime}</span>
          </div>
          {room && (
            <div className="flex items-center gap-1 text-ink-400">
              <MapPin size={11} />
              <span className="text-xs font-mono">{room.name}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
