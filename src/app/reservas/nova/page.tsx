'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, Clock, AlertCircle, CheckCircle2 } from 'lucide-react'
import { Navbar } from '@/components/Navbar'
import { mockRooms, mockUsers } from '@/lib/mock-data'
import { reservationsApi } from '@/lib/api'
import { Room } from '@/types'
import { roomsApi } from '@/lib/api'
import clsx from 'clsx'

const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00',
]

type FormState = 'idle' | 'loading' | 'success' | 'error'

export default function NovaReservaPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedRoom = searchParams.get('sala')

  const [rooms, setRooms] = useState<Room[]>(mockRooms)
  const [formState, setFormState] = useState<FormState>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const [form, setForm] = useState({
    roomId: preselectedRoom || '',
    userId: mockUsers[0].id,
    title: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
  })

  useEffect(() => {
    roomsApi.list().then(r => { if (r.data) setRooms(r.data) })
  }, [])

  const availableRooms = rooms.filter(r => r.status !== 'maintenance')
  const endOptions = TIME_SLOTS.filter(t => t > form.startTime)

  const handleSubmit = async () => {
    if (!form.roomId || !form.title || !form.date) {
      setErrorMsg('Preencha todos os campos obrigatórios.')
      return
    }
    if (form.startTime >= form.endTime) {
      setErrorMsg('O horário de início deve ser anterior ao de término.')
      return
    }

    setFormState('loading')
    setErrorMsg('')

    const res = await reservationsApi.create({
      roomId: form.roomId,
      userId: form.userId,
      title: form.title,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
    })

    if (res.error) {
      setErrorMsg(res.error)
      setFormState('error')
    } else {
      setFormState('success')
      setTimeout(() => router.push('/reservas'), 1500)
    }
  }

  const selectedRoom = rooms.find(r => r.id === form.roomId)

  return (
    <>
      <Navbar />
      <main className="pt-14 min-h-screen">
        {/* Header */}
        <div className="bg-white border-b border-ink-100 px-6 py-8">
          <div className="max-w-7xl mx-auto">
            <Link href="/reservas" className="btn-ghost inline-flex items-center gap-1.5 mb-4 -ml-4 text-ink-400">
              <ArrowLeft size={13} />
              voltar para reservas
            </Link>
            <h1 className="section-title">Nova Reserva</h1>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2 space-y-6">

              {/* Success */}
              {formState === 'success' && (
                <div className="flex items-center gap-2 bg-sage/10 border border-sage/30 px-4 py-3">
                  <CheckCircle2 size={16} className="text-sage-dark" />
                  <span className="text-sm font-mono text-sage-dark">Reserva criada com sucesso! Redirecionando...</span>
                </div>
              )}

              {/* Error */}
              {errorMsg && (
                <div className="flex items-center gap-2 bg-rust/10 border border-rust/30 px-4 py-3">
                  <AlertCircle size={16} className="text-rust" />
                  <span className="text-sm font-mono text-rust">{errorMsg}</span>
                </div>
              )}

              {/* Room selection */}
              <div>
                <label className="label">Sala *</label>
                <select
                  className="input"
                  value={form.roomId}
                  onChange={e => setForm({ ...form, roomId: e.target.value })}
                >
                  <option value="">Selecione uma sala</option>
                  {availableRooms.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.name} — {r.capacity} pessoas · {r.location}
                    </option>
                  ))}
                </select>
              </div>

              {/* User */}
              <div>
                <label className="label">Responsável *</label>
                <select
                  className="input"
                  value={form.userId}
                  onChange={e => setForm({ ...form, userId: e.target.value })}
                >
                  {mockUsers.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.name} — {u.department}
                    </option>
                  ))}
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="label">Título / Motivo *</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Ex: Reunião de sprint, Workshop, Entrevista..."
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                />
              </div>

              {/* Date */}
              <div>
                <label className="label">Data *</label>
                <input
                  type="date"
                  className="input"
                  value={form.date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                />
              </div>

              {/* Time */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Início *</label>
                  <select
                    className="input"
                    value={form.startTime}
                    onChange={e => setForm({ ...form, startTime: e.target.value })}
                  >
                    {TIME_SLOTS.slice(0, -1).map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Término *</label>
                  <select
                    className="input"
                    value={form.endTime}
                    onChange={e => setForm({ ...form, endTime: e.target.value })}
                  >
                    {endOptions.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Submit */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleSubmit}
                  disabled={formState === 'loading' || formState === 'success'}
                  className="btn-primary flex items-center gap-2"
                >
                  {formState === 'loading' ? (
                    <>
                      <span className="w-3 h-3 border border-ink-50 border-t-transparent rounded-full animate-spin" />
                      Verificando conflitos...
                    </>
                  ) : (
                    <>
                      <Calendar size={14} />
                      Confirmar reserva
                    </>
                  )}
                </button>
                <Link href="/reservas" className="btn-secondary">
                  Cancelar
                </Link>
              </div>
            </div>

            {/* Summary */}
            <div>
              <div className="card p-5 sticky top-24">
                <h3 className="text-xs font-mono text-ink-400 uppercase tracking-widest mb-4">Resumo</h3>
                {selectedRoom ? (
                  <div className="space-y-3">
                    <div>
                      <div className="font-body font-semibold text-ink">{selectedRoom.name}</div>
                      <div className="text-xs font-mono text-ink-400">{selectedRoom.location} · {selectedRoom.capacity} pessoas</div>
                    </div>
                    <div className="divider" />
                    {form.title && (
                      <div>
                        <div className="text-xs font-mono text-ink-400 mb-0.5">Motivo</div>
                        <div className="text-sm text-ink">{form.title}</div>
                      </div>
                    )}
                    {form.date && (
                      <div className="flex items-center gap-2 text-sm text-ink">
                        <Calendar size={13} className="text-ink-300" />
                        {new Date(form.date + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-ink">
                      <Clock size={13} className="text-ink-300" />
                      {form.startTime} – {form.endTime}
                    </div>
                  </div>
                ) : (
                  <p className="text-ink-300 font-mono text-xs">Selecione uma sala para ver o resumo.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
