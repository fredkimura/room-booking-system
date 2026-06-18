'use client'

import { useEffect, useState } from 'react'
import { Activity, CheckCircle2, XCircle, Clock, RefreshCw, Database, Cpu, Zap } from 'lucide-react'
import { Navbar } from '@/components/Navbar'
import clsx from 'clsx'

interface ServiceStatus {
  name: string
  url: string
  port: string
  status: 'online' | 'offline' | 'checking'
  latency?: number
  lastChecked?: Date
}

const SERVICES: Omit<ServiceStatus, 'status'>[] = [
  { name: 'API Gateway', url: 'http://localhost:3000', port: ':3000' },
  { name: 'Serviço de Reservas', url: 'http://localhost:3001', port: ':3001' },
  { name: 'Serviço de Salas', url: 'http://localhost:3002', port: ':3002' },
  { name: 'Serviço de Usuários', url: 'http://localhost:3003', port: ':3003' },
]

export default function MonitorPage() {
  const [services, setServices] = useState<ServiceStatus[]>(
    SERVICES.map(s => ({ ...s, status: 'checking' }))
  )
  const [refreshing, setRefreshing] = useState(false)
  const [lastRefresh, setLastRefresh] = useState(new Date())

  const checkAll = async () => {
    setRefreshing(true)
    const results = await Promise.all(
      SERVICES.map(async (svc) => {
        const start = Date.now()
        try {
          const res = await fetch(`${svc.url}/health`, {
            signal: AbortSignal.timeout(3000),
          })
          return {
            ...svc,
            status: res.ok ? 'online' as const : 'offline' as const,
            latency: Date.now() - start,
            lastChecked: new Date(),
          }
        } catch {
          return {
            ...svc,
            status: 'offline' as const,
            latency: Date.now() - start,
            lastChecked: new Date(),
          }
        }
      })
    )
    setServices(results)
    setLastRefresh(new Date())
    setRefreshing(false)
  }

  useEffect(() => {
    checkAll()
    const interval = setInterval(checkAll, 30000)
    return () => clearInterval(interval)
  }, [])

  const online = services.filter(s => s.status === 'online').length
  const total = services.length

  return (
    <>
      <Navbar />
      <main className="pt-14 min-h-screen">
        {/* Header */}
        <div className="bg-white border-b border-ink-100 px-6 py-8">
          <div className="max-w-7xl mx-auto flex items-start justify-between">
            <div>
              <h1 className="section-title mb-1">Monitor de Serviços</h1>
              <p className="text-sm text-ink-400 font-mono">
                {online}/{total} serviços respondendo · atualiza a cada 30s
              </p>
            </div>
            <button
              onClick={checkAll}
              disabled={refreshing}
              className="btn-secondary flex items-center gap-1.5"
            >
              <RefreshCw size={13} className={clsx(refreshing && 'animate-spin')} />
              Verificar agora
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Overview */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-2">
                <Activity size={14} className="text-ink-400" />
                <span className="text-xs font-mono text-ink-400 uppercase tracking-wider">Status geral</span>
              </div>
              <div className={clsx(
                'font-display text-2xl font-bold',
                online === total ? 'text-sage' : online === 0 ? 'text-rust' : 'text-amber-dark'
              )}>
                {online === total ? 'Operacional' : online === 0 ? 'Indisponível' : 'Degradado'}
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-2">
                <Cpu size={14} className="text-ink-400" />
                <span className="text-xs font-mono text-ink-400 uppercase tracking-wider">Serviços online</span>
              </div>
              <div className="font-display text-2xl font-bold text-ink">
                {online} <span className="text-ink-300 text-lg">/ {total}</span>
              </div>
            </div>
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-2">
                <Clock size={14} className="text-ink-400" />
                <span className="text-xs font-mono text-ink-400 uppercase tracking-wider">Última verificação</span>
              </div>
              <div className="font-mono text-sm text-ink">
                {lastRefresh.toLocaleTimeString('pt-BR')}
              </div>
            </div>
          </div>

          {/* Services */}
          <h2 className="text-xs font-mono text-ink-400 uppercase tracking-widest mb-3">Serviços</h2>
          <div className="grid gap-3 mb-8">
            {services.map(svc => (
              <div key={svc.name} className="card p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {svc.status === 'checking' ? (
                    <span className="w-3 h-3 rounded-full bg-ink-200 animate-pulse" />
                  ) : svc.status === 'online' ? (
                    <CheckCircle2 size={16} className="text-sage" />
                  ) : (
                    <XCircle size={16} className="text-rust" />
                  )}
                  <div>
                    <div className="font-body font-semibold text-sm text-ink">{svc.name}</div>
                    <div className="text-xs font-mono text-ink-400">{svc.url}</div>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  {svc.latency !== undefined && (
                    <div className="text-right">
                      <div className={clsx(
                        'text-sm font-mono font-medium',
                        svc.latency < 100 ? 'text-sage' : svc.latency < 500 ? 'text-amber-dark' : 'text-rust'
                      )}>
                        {svc.status === 'offline' ? '—' : `${svc.latency}ms`}
                      </div>
                      <div className="text-xs font-mono text-ink-300">latência</div>
                    </div>
                  )}
                  <div className={clsx(
                    'px-3 py-1 text-xs font-mono border',
                    svc.status === 'online' && 'badge-available',
                    svc.status === 'offline' && 'badge-occupied',
                    svc.status === 'checking' && 'bg-ink-50 text-ink-300 border-ink-100',
                  )}>
                    {svc.status === 'checking' ? 'verificando...' : svc.status === 'online' ? 'online' : 'offline'}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Architecture note */}
          <div className="card p-6 bg-ink text-ink-50">
            <div className="flex items-center gap-2 mb-4">
              <Zap size={14} className="text-amber" />
              <h3 className="text-xs font-mono text-ink-300 uppercase tracking-widest">Arquitetura distribuída</h3>
            </div>
            <div className="font-mono text-xs text-ink-400 space-y-1 leading-relaxed">
              <div className="text-ink-200">Cliente → Gateway (:3000) → Middleware → Controller → Service → Banco</div>
              <div className="text-ink-500">↕ pub/sub assíncrono (event bus)</div>
              <div className="text-ink-400">Reservas (:3001) · Salas (:3002) · Usuários (:3003)</div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
