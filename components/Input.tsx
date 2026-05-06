'use client'

import React from 'react'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  fullWidth?: boolean
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, fullWidth = false, className = '', ...props }, ref) => {
    const baseClass = `
      w-full px-lg py-md
      border border-gray-300 rounded-md
      bg-white text-gray-900 text-base
      placeholder:text-gray-500
      focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent
      disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed
      transition-all duration-180
    `
    const errorClass = error ? 'border-red-500 focus:ring-red-500' : ''
    const widthClass = fullWidth ? 'w-full' : 'w-auto'
    const finalClass = `${baseClass} ${errorClass} ${widthClass} ${className}`.trim()

    return (
      <div className={widthClass}>
        {label && (
          <label className="block text-sm font-medium text-gray-800 mb-sm">
            {label}
          </label>
        )}
        <input ref={ref} className={finalClass} {...props} />
        {error && <p className="text-sm text-red-600 mt-xs">{error}</p>}
        {hint && <p className="text-sm text-gray-500 mt-xs">{hint}</p>}
      </div>
    )
  },
)

Input.displayName = 'Input'

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
  fullWidth?: boolean
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, fullWidth = false, className = '', rows = 4, ...props }, ref) => {
    const baseClass = `
      w-full px-lg py-md
      border border-gray-300 rounded-md
      bg-white text-gray-900 text-base
      placeholder:text-gray-500
      focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent
      disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed
      transition-all duration-180 resize-none
    `
    const errorClass = error ? 'border-red-500 focus:ring-red-500' : ''
    const widthClass = fullWidth ? 'w-full' : 'w-auto'
    const finalClass = `${baseClass} ${errorClass} ${widthClass} ${className}`.trim()

    return (
      <div className={widthClass}>
        {label && (
          <label className="block text-sm font-medium text-gray-800 mb-sm">
            {label}
          </label>
        )}
        <textarea ref={ref} className={finalClass} rows={rows} {...props} />
        {error && <p className="text-sm text-red-600 mt-xs">{error}</p>}
        {hint && <p className="text-sm text-gray-500 mt-xs">{hint}</p>}
      </div>
    )
  },
)

Textarea.displayName = 'Textarea'

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  hint?: string
  fullWidth?: boolean
  options: Array<{ value: string; label: string }>
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, fullWidth = false, options, className = '', ...props }, ref) => {
    const baseClass = `
      w-full px-lg py-md
      border border-gray-300 rounded-md
      bg-white text-gray-900 text-base
      focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent
      disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed
      transition-all duration-180 appearance-none
    `
    const errorClass = error ? 'border-red-500 focus:ring-red-500' : ''
    const widthClass = fullWidth ? 'w-full' : 'w-auto'
    const finalClass = `${baseClass} ${errorClass} ${widthClass} ${className}`.trim()

    return (
      <div className={widthClass}>
        {label && (
          <label className="block text-sm font-medium text-gray-800 mb-sm">
            {label}
          </label>
        )}
        <select ref={ref} className={finalClass} {...props}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && <p className="text-sm text-red-600 mt-xs">{error}</p>}
        {hint && <p className="text-sm text-gray-500 mt-xs">{hint}</p>}
      </div>
    )
  },
)

Select.displayName = 'Select'

export interface FormGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  gap?: 'sm' | 'md' | 'lg'
}

export const FormGroup: React.FC<FormGroupProps> = ({
  children,
  gap = 'md',
  className = '',
  ...props
}) => {
  const gapClass = {
    sm: 'gap-sm',
    md: 'gap-md',
    lg: 'gap-lg',
  }[gap]
  const finalClass = `flex flex-col ${gapClass} ${className}`.trim()

  return (
    <div className={finalClass} {...props}>
      {children}
    </div>
  )
}

FormGroup.displayName = 'FormGroup'
