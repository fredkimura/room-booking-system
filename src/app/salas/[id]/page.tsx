'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, MapPin, Users, Calendar, CheckCircle2, XCircle, Wrench } from 'lucide-react'
import { Navbar } from '@/components/Navbar'
import { ReservationCard } from '@/components/ReservationCard'
import { mockRooms, mockReservations, mockUsers } from '@/lib/mock-data'
import { roomsApi, reservationsApi } from '@/lib/api'
import { Room, Reservation } from '@/types'
import clsx from 'clsx'

const statusInfo = {
  available: { label: 'Disponível', icon: CheckCircle2, color: 'text-sage' },
  occupied: { label: 'Ocupada', icon: XCircle, color: 'text-rust' },
  maintenance: { label: 'Em manutenção', icon: Wrench, color: 'text-amber-dark' },
}

export default function RoomDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [room, setRoom] = useState<Room | undefined>(mockRooms.find(r => r.id === id))
  const [reservations, setReservations] = useState<Reservation[]>(
    mockReservations.filter(r => r.roomId === id)
  )

  useEffect(() => {
    roomsApi.get(id).then(r => { if (r.data) setRoom(r.data) })
    reservationsApi.listByRoom(id).then(r => { if (r.data) setReservations(r.data) })
  }, [id])

  if (!room) return null

  const StatusIcon = statusInfo[room.status].icon

  return (
    <>
      <Navbar />
      <main className="pt-14 min-h-screen">
        {/* Header */}
        <div className="bg-white border-b border-ink-100 px-6 py-8">
          <div className="max-w-7xl mx-auto">
            <Link href="/salas" className="btn-ghost inline-flex items-center gap-1.5 mb-4 -ml-4 text-ink-400">
              <ArrowLeft size={13} />
              voltar para salas
            </Link>
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <h1 className="section-title mb-2">{room.name}</h1>
                <div className="flex items-center gap-4 text-ink-400">
                  <div className="flex items-center gap-1">
                    <MapPin size={13} />
                    <span className="text-sm font-mono">{room.location} · {room.floor === 0 ? 'Térreo' : `${room.floor}º andar`}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users size={13} />
                    <span className="text-sm font-mono">{room.capacity} pessoas</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className={clsx('flex items-center gap-1.5 font-mono text-sm', statusInfo[room.status].color)}>
                  <StatusIcon size={15} />
                  {statusInfo[room.status].label}
                </div>
                {room.status === 'available' && (
                  <Link
                    href={`/reservas/nova?sala=${room.id}`}
                    className="btn-primary flex items-center gap-1.5"
                  >
                    <Calendar size={13} />
                    Reservar esta sala
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left */}
          <div className="lg:col-span-2">
            {/* Amenities */}
            <div className="mb-8">
              <h2 className="text-xs font-mono text-ink-400 uppercase tracking-widest mb-3">Recursos disponíveis</h2>
              <div className="flex flex-wrap gap-2">
                {room.amenities.map(a => (
                  <span key={a} className="bg-ink-50 border border-ink-100 text-ink-500 text-sm font-mono px-3 py-1.5">
                    {a}
                  </span>
                ))}
              </div>
            </div>

            {/* Reservations */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-mono text-ink-400 uppercase tracking-widest">Reservas nesta sala</h2>
                <span className="text-xs font-mono text-ink-300">{reservations.filter(r => r.status === 'confirmed').length} ativas</span>
              </div>
              {reservations.length === 0 ? (
                <div className="card p-8 text-center">
                  <p className="text-ink-300 font-mono text-sm">Nenhuma reserva registrada.</p>
                </div>
              ) : (
                <div className="grid gap-2">
                  {reservations.map(res => (
                    <ReservationCard
                      key={res.id}
                      reservation={res}
                      room={room}
                      user={mockUsers.find(u => u.id === res.userId)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right */}
          <div>
            <div className="card p-5 mb-4">
              <h3 className="text-xs font-mono text-ink-400 uppercase tracking-widest mb-3">Detalhes</h3>
              <dl className="space-y-2">
                {[
                  { label: 'ID da sala', value: room.id },
                  { label: 'Localização', value: room.location },
                  { label: 'Andar', value: room.floor === 0 ? 'Térreo' : `${room.floor}º andar` },
                  { label: 'Capacidade', value: `${room.capacity} pessoas` },
                  { label: 'Status', value: statusInfo[room.status].label },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-1 border-b border-ink-50">
                    <dt className="text-xs font-mono text-ink-400">{label}</dt>
                    <dd className="text-xs font-mono text-ink font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
