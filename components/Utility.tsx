'use client'

import React from 'react'

type AlertType = 'success' | 'error' | 'warning' | 'info'

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  type: AlertType
  title?: string
  message: string
  onClose?: () => void
  dismissible?: boolean
}

const typeClasses: Record<AlertType, { bg: string; text: string; border: string; icon: string }> = {
  success: {
    bg: 'bg-green-50',
    text: 'text-green-800',
    border: 'border-green-200',
    icon: '✓',
  },
  error: {
    bg: 'bg-red-50',
    text: 'text-red-800',
    border: 'border-red-200',
    icon: '✕',
  },
  warning: {
    bg: 'bg-yellow-50',
    text: 'text-yellow-800',
    border: 'border-yellow-200',
    icon: '!',
  },
  info: {
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    border: 'border-blue-200',
    icon: 'ⓘ',
  },
}

export const Alert: React.FC<AlertProps> = ({
  type,
  title,
  message,
  onClose,
  dismissible = false,
  className = '',
  ...props
}) => {
  const { bg, text, border, icon } = typeClasses[type]
  const baseClass = `rounded-md border px-lg py-md flex gap-md`
  const finalClass = `${baseClass} ${bg} ${text} ${border} ${className}`.trim()

  return (
    <div className={finalClass} {...props}>
      <span className="flex-shrink-0 font-bold">{icon}</span>
      <div className="flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <p className="text-sm">{message}</p>
      </div>
      {dismissible && onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 hover:opacity-70 transition-opacity"
        >
          ✕
        </button>
      )}
    </div>
  )
}

Alert.displayName = 'Alert'

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string
  alt?: string
  name?: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  name = 'User',
  size = 'md',
  className = '',
  ...props
}) => {
  const baseClass = `rounded-full flex items-center justify-center font-semibold`
  const sizeClass = sizeClasses[size]
  const finalClass = `${baseClass} ${sizeClass} ${className}`.trim()

  if (src) {
    return (
      <img
        src={src}
        alt={alt || name}
        className={`${finalClass} object-cover`}
        {...props}
      />
    )
  }

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div
      className={`${finalClass} bg-orange-500 text-white`}
      {...props}
    >
      {initials}
    </div>
  )
}

Avatar.displayName = 'Avatar'

export interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg'
  color?: 'orange' | 'gray' | 'white'
}

const spinnerSizes = {
  sm: 'w-4 h-4',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
}

const spinnerColors = {
  orange: 'text-orange-500',
  gray: 'text-gray-500',
  white: 'text-white',
}

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  color = 'orange',
  className = '',
  ...props
}) => {
  const baseClass = `animate-spin`
  const sizeClass = spinnerSizes[size]
  const colorClass = spinnerColors[color]
  const finalClass = `${baseClass} ${sizeClass} ${colorClass} ${className}`.trim()

  return (
    <svg
      className={finalClass}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      {...props}
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
  )
}

Spinner.displayName = 'Spinner'
