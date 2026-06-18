'use client'

import { useState, useEffect } from 'react'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

export function ApiStatus() {
  const [status, setStatus] = useState<'checking' | 'online' | 'offline'>('checking')

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch(`${API_BASE}/salas`, { signal: AbortSignal.timeout(3000) })
        setStatus(res.ok ? 'online' : 'offline')
      } catch {
        setStatus('offline')
      }
    }
    check()
    const interval = setInterval(check, 30000)
    return () => clearInterval(interval)
  }, [])

  if (status === 'checking') return null

  if (status === 'online') {
    return (
      <div className="flex items-center gap-1.5 text-sage text-xs font-mono">
        <CheckCircle2 size={12} />
        API conectada ({API_BASE})
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5 bg-amber/10 border border-amber/30 px-3 py-2 text-xs font-mono text-amber-dark">
      <AlertCircle size={12} />
      Backend não encontrado em {API_BASE} — exibindo dados de demonstração
    </div>
  )
}
