'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Filter } from 'lucide-react'
import { Navbar } from '@/components/Navbar'
import { ReservationCard } from '@/components/ReservationCard'
import { mockRooms, mockReservations, mockUsers } from '@/lib/mock-data'
import { reservationsApi } from '@/lib/api'
import { Reservation } from '@/types'
import clsx from 'clsx'

type Tab = 'all' | 'today' | 'upcoming' | 'cancelled'

export default function ReservasPage() {
  const [reservations, setReservations] = useState<Reservation[]>(mockReservations)
  const [tab, setTab] = useState<Tab>('all')
  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    reservationsApi.list().then(r => { if (r.data) setReservations(r.data) })
  }, [])

  const handleCancel = async (id: string) => {
    if (!confirm('Cancelar esta reserva?')) return
    setReservations(prev =>
      prev.map(r => r.id === id ? { ...r, status: 'cancelled' as const } : r)
    )
    // API call would go here: await reservationsApi.cancel(id)
  }

  const filtered = reservations.filter(r => {
    if (tab === 'today') return r.date === today && r.status === 'confirmed'
    if (tab === 'upcoming') return r.date > today && r.status === 'confirmed'
    if (tab === 'cancelled') return r.status === 'cancelled'
    return true
  })

  const tabCounts = {
    all: reservations.length,
    today: reservations.filter(r => r.date === today && r.status === 'confirmed').length,
    upcoming: reservations.filter(r => r.date > today && r.status === 'confirmed').length,
    cancelled: reservations.filter(r => r.status === 'cancelled').length,
  }

  return (
    <>
      <Navbar />
      <main className="pt-14 min-h-screen">
        {/* Header */}
        <div className="bg-white border-b border-ink-100 px-6 py-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div>
              <h1 className="section-title mb-1">Reservas</h1>
              <p className="text-sm text-ink-400 font-mono">{reservations.filter(r => r.status === 'confirmed').length} ativas</p>
            </div>
            <Link href="/reservas/nova" className="btn-primary flex items-center gap-1.5">
              <Plus size={14} />
              Nova reserva
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white border-b border-ink-100 px-6">
          <div className="max-w-7xl mx-auto flex gap-0">
            {([
              ['all', 'Todas'],
              ['today', 'Hoje'],
              ['upcoming', 'Próximas'],
              ['cancelled', 'Canceladas'],
            ] as [Tab, string][]).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={clsx(
                  'px-4 py-3 text-xs font-mono border-b-2 transition-all duration-150',
                  tab === key
                    ? 'border-ink text-ink'
                    : 'border-transparent text-ink-400 hover:text-ink'
                )}
              >
                {label} ({tabCounts[key]})
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-ink-300 font-mono text-sm">Nenhuma reserva nesta categoria.</p>
              {tab !== 'cancelled' && (
                <Link href="/reservas/nova" className="btn-secondary mt-4 inline-flex items-center gap-1.5">
                  <Plus size={13} />
                  Criar nova reserva
                </Link>
              )}
            </div>
          ) : (
            <div className="grid gap-2 max-w-3xl">
              {filtered.map(res => (
                <div key={res.id} className="animate-fade-in">
                  <ReservationCard
                    reservation={res}
                    room={mockRooms.find(r => r.id === res.roomId)}
                    user={mockUsers.find(u => u.id === res.userId)}
                    onCancel={handleCancel}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  )
}
