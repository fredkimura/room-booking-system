'use client'

import Link from 'next/link'
import { MapPin, Users, Wifi, Monitor, Mic, Wind } from 'lucide-react'
import { Room } from '@/types'
import clsx from 'clsx'

const amenityIcons: Record<string, React.ReactNode> = {
  'Projetor': <Monitor size={11} />,
  'Projetor duplo': <Monitor size={11} />,
  'Projetor 4K': <Monitor size={11} />,
  'Videoconferência': <Wifi size={11} />,
  'Sistema de som': <Mic size={11} />,
  'Ar condicionado': <Wind size={11} />,
}

const statusLabel: Record<string, string> = {
  available: 'disponível',
  occupied: 'ocupada',
  maintenance: 'manutenção',
}

const roomPatterns = [
  'bg-gradient-to-br from-ink-100 to-ink-200',
  'bg-gradient-to-br from-amber/20 to-amber/5',
  'bg-gradient-to-br from-sage/20 to-sage/5',
  'bg-gradient-to-br from-rust/10 to-ink-100',
  'bg-gradient-to-br from-ink-200 to-ink-100',
  'bg-gradient-to-br from-sage/10 to-amber/10',
]

interface RoomCardProps {
  room: Room
}

export function RoomCard({ room }: RoomCardProps) {
  return (
    <Link href={`/salas/${room.id}`} className="block group">
      <div className="card card-hover overflow-hidden">
        {/* Room visual */}
        <div className={clsx('h-32 relative flex items-end p-4', roomPatterns[room.imageIndex % roomPatterns.length])}>
          {/* Grid pattern overlay */}
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: 'repeating-linear-gradient(0deg, #0D0D0D 0px, transparent 1px, transparent 24px), repeating-linear-gradient(90deg, #0D0D0D 0px, transparent 1px, transparent 24px)',
            }}
          />
          <div className="relative z-10">
            <span className="font-display text-2xl font-bold text-ink leading-none">
              {room.name.replace('Sala ', '').replace('Auditório ', '')}
            </span>
          </div>
          {/* Status badge */}
          <div className={clsx(
            'absolute top-3 right-3 text-xs font-mono px-2 py-0.5 border',
            room.status === 'available' && 'badge-available',
            room.status === 'occupied' && 'badge-occupied',
            room.status === 'maintenance' && 'badge-maintenance',
          )}>
            {statusLabel[room.status]}
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-body font-semibold text-sm text-ink mb-3">{room.name}</h3>

          <div className="flex items-center gap-4 mb-3">
            <div className="flex items-center gap-1 text-ink-400">
              <MapPin size={12} />
              <span className="text-xs font-mono">{room.location} · {room.floor === 0 ? 'Térreo' : `${room.floor}º andar`}</span>
            </div>
            <div className="flex items-center gap-1 text-ink-400">
              <Users size={12} />
              <span className="text-xs font-mono">{room.capacity} pessoas</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {room.amenities.slice(0, 3).map((a) => (
              <span key={a} className="flex items-center gap-1 bg-ink-50 text-ink-400 text-xs font-mono px-2 py-0.5 border border-ink-100">
                {amenityIcons[a] || null}
                {a}
              </span>
            ))}
            {room.amenities.length > 3 && (
              <span className="text-xs font-mono text-ink-300 px-2 py-0.5">
                +{room.amenities.length - 3}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
