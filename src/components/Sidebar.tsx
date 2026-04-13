import React from 'react'
import { ChevronDown, ChevronRight, X } from 'lucide-react'
import { cn } from '../utils/helpers'
import { NAV_ITEMS, type NavItem } from '../utils/navigation'
import { useDocsStore } from '../store/useDocsStore'

export const Sidebar: React.FC = () => {
  const { activeSectionId, navigateTo, expandedGroups, toggleGroup, sidebarOpen, setSidebarOpen } =
    useDocsStore()

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 h-full z-30 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 shadow-sm',
          'lg:translate-x-0 lg:static lg:z-auto lg:shadow-none',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Logo / brand */}
        <div className="flex items-center justify-between px-5 h-14 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-sm">
              <span className="text-white text-xs font-display font-bold">D</span>
            </div>
            <div>
              <p className="text-sm font-display font-semibold text-slate-900 leading-none">DFL API Hub</p>
              <p className="text-[10px] text-slate-400 leading-none mt-0.5">Developer Docs</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-slate-600"
          >
            <X size={16} />
          </button>
        </div>

        {/* Nav list */}
        <nav className="flex-1 overflow-y-auto py-4 px-2">
          {NAV_ITEMS.map((group) => (
            <NavGroup
              key={group.id}
              group={group}
              isExpanded={expandedGroups.has(group.id)}
              activeSectionId={activeSectionId}
              onToggle={() => toggleGroup(group.id)}
              onSelect={(id) => {
                navigateTo(id)
                setSidebarOpen(false)
              }}
            />
          ))}
        </nav>

        {/* Bottom env badge */}
        <div className="px-4 py-3 border-t border-slate-200 shrink-0">
          <p className="text-[10px] text-slate-400 uppercase tracking-widest">v1.0 · April 2026</p>
        </div>
      </aside>
    </>
  )
}

// ─── NavGroup ───────────────────────────────────────────────────────────────

interface NavGroupProps {
  group: NavItem
  isExpanded: boolean
  activeSectionId: string
  onToggle: () => void
  onSelect: (id: string) => void
}

const NavGroup: React.FC<NavGroupProps> = ({
  group,
  isExpanded,
  activeSectionId,
  onToggle,
  onSelect,
}) => {
  const hasActive = group.children?.some((c) => c.id === activeSectionId)

  return (
    <div className="mb-1">
      {/* Group header */}
      <button
        onClick={onToggle}
        className={cn(
          'w-full flex items-center justify-between px-3 py-2 rounded-lg text-base transition-colors',
          hasActive
            ? 'text-brand-700 bg-brand-50 font-semibold'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100',
        )}
      >
        <span className="font-medium">{group.label}</span>
        {isExpanded ? (
          <ChevronDown size={14} className="opacity-60" />
        ) : (
          <ChevronRight size={14} className="opacity-40" />
        )}
      </button>

      {/* Children */}
      {isExpanded && group.children && (
        <div className="ml-3 mt-0.5 border-l border-slate-200 pl-3 space-y-0.5">
          {group.children.map((child) => (
            <button
              key={child.id}
              onClick={() => onSelect(child.id)}
              className={cn(
                'w-full text-left px-2 py-1.5 rounded-md text-sm transition-colors',
                activeSectionId === child.id
                  ? 'text-brand-700 bg-brand-50 font-semibold border-l-2 border-brand-500 -ml-px pl-3'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100',
              )}
            >
              {child.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
