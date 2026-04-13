import React from 'react'
import { cn } from '../utils/helpers'

interface BadgeProps {
  label: string
  className?: string
}

export const Badge: React.FC<BadgeProps> = ({ label, className }) => (
  <span className={cn('method-badge', className)}>{label}</span>
)
