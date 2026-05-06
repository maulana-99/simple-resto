'use client'

import React from 'react'

type BadgeStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: BadgeStatus
  children: React.ReactNode
}

const statusClasses: Record<BadgeStatus, string> = {
  pending: 'bg-orange-100 text-orange-600',
  confirmed: 'bg-blue-100 text-blue-700',
  preparing: 'bg-yellow-100 text-yellow-700',
  ready: 'bg-green-100 text-green-700',
  completed: 'bg-gray-100 text-gray-700',
  cancelled: 'bg-red-100 text-red-700',
}

export const Badge: React.FC<BadgeProps> = ({ status, children, className = '', ...props }) => {
  const baseClass =
    'inline-flex items-center px-2.5 py-0.75 text-caption rounded-pill font-semibold'
  const finalClass = `${baseClass} ${statusClasses[status]} ${className}`.trim()

  return (
    <span className={finalClass} {...props}>
      {children}
    </span>
  )
}

Badge.displayName = 'Badge'
