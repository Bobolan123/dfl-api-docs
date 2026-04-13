import React from 'react'

interface SectionHeaderProps {
  title: string
  subtitle?: string
  tag?: string
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle, tag }) => (
  <div className="mb-8">
    {tag && (
      <span className="text-xs font-semibold text-brand-600 uppercase tracking-widest mb-2 block">
        {tag}
      </span>
    )}
    <h2 className="text-3xl font-display font-semibold text-slate-900 mb-2">{title}</h2>
    {subtitle && (
      <p className="text-slate-500 text-base leading-relaxed max-w-2xl">{subtitle}</p>
    )}
    <div className="mt-4 h-px bg-gradient-to-r from-brand-400/50 via-brand-200/20 to-transparent" />
  </div>
)
