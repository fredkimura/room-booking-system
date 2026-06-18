'use client'

import { useEffect, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { Navbar } from '@/components/Navbar'
import { RoomCard } from '@/components/RoomCard'
import { mockRooms } from '@/lib/mock-data'
import { roomsApi } from '@/lib/api'
import { Room } from '@/types'
import clsx from 'clsx'

type StatusFilter = 'all' | 'available' | 'occupied' | 'maintenance'

export default function SalasPage() {
  const [rooms, setRooms] = useState<Room[]>(mockRooms)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [minCapacity, setMinCapacity] = useState(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    roomsApi.list().then(r => {
      if (r.data) setRooms(r.data)
      setLoading(false)
    })
  }, [])

  const filtered = rooms.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.location.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter
    const matchesCapacity = r.capacity >= minCapacity
    return matchesSearch && matchesStatus && matchesCapacity
  })

  const counts = {
    all: rooms.length,
    available: rooms.filter(r => r.status === 'available').length,
    occupied: rooms.filter(r => r.status === 'occupied').length,
    maintenance: rooms.filter(r => r.status === 'maintenance').length,
  }

  return (
    <>
      <Navbar />
      <main className="pt-14 min-h-screen">
        {/* Header */}
        <div className="bg-white border-b border-ink-100 px-6 py-8">
          <div className="max-w-7xl mx-auto">
            <h1 className="section-title mb-1">Salas</h1>
            <p className="text-sm text-ink-400 font-mono">{rooms.length} ambientes cadastrados</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border-b border-ink-100 px-6 py-3 sticky top-14 z-40">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 min-w-48">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar sala ou localização..."
                className="input pl-8 py-2 text-xs"
              />
            </div>

            {/* Status filters */}
            <div className="flex gap-1">
              {(['all', 'available', 'occupied', 'maintenance'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={clsx(
                    'px-3 py-1.5 text-xs font-mono border transition-all duration-150',
                    statusFilter === s
                      ? 'bg-ink text-ink-50 border-ink'
                      : 'bg-white text-ink-400 border-ink-100 hover:border-ink-300 hover:text-ink'
                  )}
                >
                  {s === 'all' ? `todas (${counts.all})`
                    : s === 'available' ? `disponíveis (${counts.available})`
                    : s === 'occupied' ? `ocupadas (${counts.occupied})`
                    : `manutenção (${counts.maintenance})`}
                </button>
              ))}
            </div>

            {/* Capacity */}
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={13} className="text-ink-300" />
              <select
                value={minCapacity}
                onChange={e => setMinCapacity(Number(e.target.value))}
                className="input py-1.5 text-xs w-40"
              >
                <option value={0}>Qualquer capacidade</option>
                <option value={4}>4+ pessoas</option>
                <option value={8}>8+ pessoas</option>
                <option value={12}>12+ pessoas</option>
                <option value={20}>20+ pessoas</option>
              </select>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-ink-300 font-mono text-sm">Nenhuma sala encontrada com esses filtros.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((room, i) => (
                <div
                  key={room.id}
                  className="opacity-0-init animate-fade-up"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <RoomCard room={room} />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  )
}
