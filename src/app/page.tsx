'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Calendar, Layout, Users, ArrowRight, Clock, CheckCircle2 } from 'lucide-react'
import { Navbar } from '@/components/Navbar'
import { ApiStatus } from '@/components/ApiStatus'
import { ReservationCard } from '@/components/ReservationCard'
import { mockRooms, mockReservations, mockUsers } from '@/lib/mock-data'
import { Room, Reservation } from '@/types'
import { roomsApi, reservationsApi } from '@/lib/api'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function HomePage() {
  const [rooms, setRooms] = useState<Room[]>(mockRooms)
  const [reservations, setReservations] = useState<Reservation[]>(mockReservations)
  const today = format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR })

  useEffect(() => {
    roomsApi.list().then(r => { if (r.data) setRooms(r.data) })
    reservationsApi.list().then(r => { if (r.data) setReservations(r.data) })
  }, [])

  const available = rooms.filter(r => r.status === 'available').length
  const occupied = rooms.filter(r => r.status === 'occupied').length
  const todayReservations = reservations.filter(
    r => r.date === new Date().toISOString().split('T')[0] && r.status === 'confirmed'
  )

  return (
    <>
      <Navbar />
      <main className="pt-14 min-h-screen">
        {/* Hero */}
        <section className="bg-ink text-ink-50 px-6 py-16">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <p className="text-xs font-mono text-ink-400 uppercase tracking-widest mb-3">{today}</p>
              <h1 className="font-display text-5xl font-bold text-ink-50 leading-tight mb-4">
                Sistema de<br />Reservas
              </h1>
              <p className="text-ink-300 font-body text-base max-w-md leading-relaxed">
                Gerencie salas de reunião de forma eficiente com consistência e controle de concorrência.
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 max-w-lg">
              {[
                { label: 'disponíveis agora', value: available, color: 'text-sage' },
                { label: 'em uso agora', value: occupied, color: 'text-rust' },
                { label: 'reservas hoje', value: todayReservations.length, color: 'text-amber' },
              ].map(({ label, value, color }) => (
                <div key={label} className="border border-ink-700 p-4">
                  <div className={`font-display text-3xl font-bold ${color}`}>{value}</div>
                  <div className="text-xs font-mono text-ink-400 mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* API status */}
        <div className="max-w-7xl mx-auto px-6 py-3">
          <ApiStatus />
        </div>

        {/* Quick actions */}
        <section className="max-w-7xl mx-auto px-6 py-8">
          <h2 className="text-xs font-mono text-ink-400 uppercase tracking-widest mb-4">Acesso rápido</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { href: '/salas', label: 'Ver salas disponíveis', desc: `${available} salas liberadas`, icon: Layout, accent: 'border-sage/40 hover:border-sage' },
              { href: '/reservas/nova', label: 'Nova reserva', desc: 'Agendar uma sala agora', icon: Calendar, accent: 'border-amber/40 hover:border-amber' },
              { href: '/reservas', label: 'Minhas reservas', desc: `${todayReservations.length} agendamentos hoje`, icon: Clock, accent: 'border-ink-200 hover:border-ink-400' },
            ].map(({ href, label, desc, icon: Icon, accent }) => (
              <Link
                key={href}
                href={href}
                className={`card p-5 border-l-2 ${accent} transition-all duration-200 group flex items-center justify-between`}
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Icon size={15} className="text-ink-400" />
                    <span className="font-body font-semibold text-sm text-ink">{label}</span>
                  </div>
                  <span className="text-xs font-mono text-ink-400">{desc}</span>
                </div>
                <ArrowRight size={16} className="text-ink-200 group-hover:text-ink transition-colors" />
              </Link>
            ))}
          </div>
        </section>

        {/* Today's reservations */}
        {todayReservations.length > 0 && (
          <section className="max-w-7xl mx-auto px-6 pb-12">
            <div className="divider mb-6" />
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-mono text-ink-400 uppercase tracking-widest">Reservas de hoje</h2>
              <Link href="/reservas" className="text-xs font-mono text-ink-400 hover:text-ink transition-colors flex items-center gap-1">
                ver todas <ArrowRight size={11} />
              </Link>
            </div>
            <div className="grid gap-2">
              {todayReservations.map(res => (
                <ReservationCard
                  key={res.id}
                  reservation={res}
                  room={rooms.find(r => r.id === res.roomId)}
                  user={mockUsers.find(u => u.id === res.userId)}
                  compact
                />
              ))}
            </div>
          </section>
        )}

        {/* Architecture note */}
        <section className="border-t border-ink-100 bg-white">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <h2 className="text-xs font-mono text-ink-400 uppercase tracking-widest mb-4">Arquitetura do sistema</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'API Gateway', port: ':3000', desc: 'Ponto de entrada único' },
                { label: 'Serviço Reservas', port: ':3001', desc: 'Lógica de agendamentos' },
                { label: 'Serviço Salas', port: ':3002', desc: 'Gestão de ambientes' },
                { label: 'Serviço Usuários', port: ':3003', desc: 'Cadastro e identidade' },
              ].map(({ label, port, desc }) => (
                <div key={port} className="bg-ink-50 border border-ink-100 p-3">
                  <div className="font-mono text-xs text-amber font-medium">{port}</div>
                  <div className="font-body text-sm font-semibold text-ink mt-0.5">{label}</div>
                  <div className="font-mono text-xs text-ink-400 mt-1">{desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
