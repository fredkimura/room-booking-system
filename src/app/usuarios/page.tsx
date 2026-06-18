'use client'

import { useEffect, useState } from 'react'
import { Plus, User, Mail, Building2 } from 'lucide-react'
import { Navbar } from '@/components/Navbar'
import { mockUsers } from '@/lib/mock-data'
import { usersApi } from '@/lib/api'
import { User as UserType } from '@/types'

export default function UsuariosPage() {
  const [users, setUsers] = useState<UserType[]>(mockUsers)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', department: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    usersApi.list().then(r => { if (r.data) setUsers(r.data) })
  }, [])

  const handleCreate = async () => {
    if (!form.name || !form.email) return
    setSaving(true)
    const res = await usersApi.create(form)
    if (res.data) {
      setUsers(prev => [...prev, res.data!])
    } else {
      // Optimistic update for demo
      setUsers(prev => [...prev, { id: String(Date.now()), ...form }])
    }
    setForm({ name: '', email: '', department: '' })
    setShowForm(false)
    setSaving(false)
  }

  return (
    <>
      <Navbar />
      <main className="pt-14 min-h-screen">
        {/* Header */}
        <div className="bg-white border-b border-ink-100 px-6 py-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div>
              <h1 className="section-title mb-1">Usuários</h1>
              <p className="text-sm text-ink-400 font-mono">{users.length} cadastrados</p>
            </div>
            <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-1.5">
              <Plus size={14} />
              Novo usuário
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Form */}
          {showForm && (
            <div className="card p-6 mb-6 border-l-2 border-amber animate-fade-in">
              <h3 className="text-xs font-mono text-ink-400 uppercase tracking-widest mb-4">Cadastrar novo usuário</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="label">Nome *</label>
                  <input
                    className="input"
                    placeholder="Nome completo"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Email *</label>
                  <input
                    type="email"
                    className="input"
                    placeholder="email@empresa.com"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Departamento</label>
                  <input
                    className="input"
                    placeholder="Ex: Engenharia"
                    value={form.department}
                    onChange={e => setForm({ ...form, department: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={handleCreate} disabled={saving} className="btn-primary">
                  {saving ? 'Salvando...' : 'Cadastrar'}
                </button>
                <button onClick={() => setShowForm(false)} className="btn-ghost">
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {/* Users table */}
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-ink-100 bg-ink-50">
                  <th className="text-left text-xs font-mono text-ink-400 uppercase tracking-widest px-5 py-3">Nome</th>
                  <th className="text-left text-xs font-mono text-ink-400 uppercase tracking-widest px-5 py-3">Email</th>
                  <th className="text-left text-xs font-mono text-ink-400 uppercase tracking-widest px-5 py-3">Departamento</th>
                  <th className="text-left text-xs font-mono text-ink-400 uppercase tracking-widest px-5 py-3">ID</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, i) => (
                  <tr
                    key={user.id}
                    className="border-b border-ink-50 hover:bg-ink-50 transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-ink-100 flex items-center justify-center text-xs font-mono text-ink-400">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-ink">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1.5 text-sm text-ink-400 font-mono">
                        <Mail size={11} />
                        {user.email}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1.5 text-sm text-ink-400 font-mono">
                        <Building2 size={11} />
                        {user.department || '—'}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-xs font-mono text-ink-300">#{user.id}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </>
  )
}
