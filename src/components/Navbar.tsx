'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Calendar, Home, Users, Layout, Activity } from 'lucide-react'
import clsx from 'clsx'

const links = [
  { href: '/', label: 'Início', icon: Home },
  { href: '/salas', label: 'Salas', icon: Layout },
  { href: '/reservas', label: 'Reservas', icon: Calendar },
  { href: '/usuarios', label: 'Usuários', icon: Users },
  { href: '/monitor', label: 'Monitor', icon: Activity },
]

export function Navbar() {
  const pathname = usePathname()

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-ink border-b border-ink-700">
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-14">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-6 h-6 bg-amber flex items-center justify-center">
            <span className="text-ink text-xs font-mono font-bold">RS</span>
          </div>
          <span className="font-display text-ink-50 text-base font-semibold tracking-tight">
            Reserva de Salas
          </span>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/' && pathname.startsWith(href))
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium font-body transition-all duration-150',
                  active
                    ? 'bg-amber text-ink'
                    : 'text-ink-300 hover:text-ink-50 hover:bg-ink-700'
                )}
              >
                <Icon size={13} />
                {label}
              </Link>
            )
          })}
        </nav>

        {/* Status dot */}
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-sage animate-pulse-slow" />
          <span className="text-xs text-ink-400 font-mono">sistema online</span>
        </div>
      </div>
    </header>
  )
}
