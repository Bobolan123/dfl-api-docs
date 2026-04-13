import React, { useEffect } from 'react'
import { Menu, Beaker, Zap } from 'lucide-react'
import { cn } from '../utils/helpers'
import { useDocsStore } from '../store/useDocsStore'
import { SearchBar } from './SearchModal'

export const Header: React.FC = () => {
  const { environment, setEnvironment, setSidebarOpen, setSearchOpen } = useDocsStore()

  // ⌘K / Ctrl+K global shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setSearchOpen])

  return (
    <header className="sticky top-0 z-10 h-14 flex items-center gap-4 px-4 md:px-6 bg-white/90 backdrop-blur-sm border-b border-slate-200 shadow-sm">
      {/* Mobile menu toggle */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="lg:hidden text-slate-400 hover:text-slate-700 transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Search bar with inline dropdown */}
      <SearchBar />

      {/* Environment switcher */}
      <div className="flex items-center rounded-lg border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
        <EnvButton
          active={environment === 'sandbox'}
          icon={<Beaker size={13} />}
          label="Sandbox"
          onClick={() => setEnvironment('sandbox')}
        />
        <EnvButton
          active={environment === 'production'}
          icon={<Zap size={13} />}
          label="Production"
          onClick={() => setEnvironment('production')}
          activeClass="bg-emerald-50 text-emerald-700 border-emerald-200"
        />
      </div>
    </header>
  )
}

// ─── EnvButton ───────────────────────────────────────────────────────────────

interface EnvButtonProps {
  active: boolean
  icon: React.ReactNode
  label: string
  onClick: () => void
  activeClass?: string
}

const EnvButton: React.FC<EnvButtonProps> = ({
  active,
  icon,
  label,
  onClick,
  activeClass = 'bg-brand-50 text-brand-700 border-brand-200',
}) => (
  <button
    onClick={onClick}
    className={cn(
      'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors',
      active
        ? cn('border', activeClass)
        : 'text-slate-500 hover:text-slate-700 hover:bg-white',
    )}
  >
    {icon}
    {label}
  </button>
)
