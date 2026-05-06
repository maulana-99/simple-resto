'use client'

import React from 'react'

type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  isLoading?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-orange-500 text-white hover:bg-orange-600 active:bg-orange-700 shadow-sm hover:shadow-md',
  outline:
    'bg-transparent text-orange-500 border-[1.5px] border-orange-500 hover:bg-orange-50 active:bg-orange-100',
  ghost:
    'bg-transparent text-gray-700 border-[1.5px] border-gray-300 hover:bg-gray-50 active:bg-gray-100',
  danger:
    'bg-red-700 text-white hover:bg-red-800 active:bg-red-900 shadow-sm hover:shadow-md',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-sm gap-1.5',
  md: 'px-5 py-2.25 text-base gap-1.5',
  lg: 'px-7 py-2.75 text-lg gap-1.5',
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = '',
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      children,
      icon,
      iconPosition = 'left',
      isLoading = false,
      disabled,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading
    const baseClass =
      'inline-flex items-center justify-center font-medium transition-all duration-180 rounded-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-orange-500 disabled:opacity-40 disabled:cursor-not-allowed'
    const widthClass = fullWidth ? 'w-full' : 'w-auto'
    const finalClass = `${baseClass} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`.trim()

    const iconClass = 'w-4 h-4 flex-shrink-0'

    return (
      <button className={finalClass} ref={ref} disabled={isDisabled} {...props}>
        {isLoading && (
          <svg
            className={`${iconClass} animate-spin`}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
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
        )}
        {!isLoading && icon && iconPosition === 'left' && (
          <span className={iconClass}>{icon}</span>
        )}
        <span>{children}</span>
        {!isLoading && icon && iconPosition === 'right' && (
          <span className={iconClass}>{icon}</span>
        )}
      </button>
    )
  },
)

Button.displayName = 'Button'
