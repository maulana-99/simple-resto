'use client'

import React from 'react'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  hoverable?: boolean
  noPadding?: boolean
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverable = false,
  noPadding = false,
  className = '',
  ...props
}) => {
  const baseClass =
    'bg-white rounded-lg border border-gray-200 shadow-sm transition-all duration-180'
  const hoverClass = hoverable ? 'hover:shadow-md hover:border-gray-300' : ''
  const paddingClass = noPadding ? '' : 'p-lg'
  const finalClass = `${baseClass} ${hoverClass} ${paddingClass} ${className}`.trim()

  return (
    <div className={finalClass} {...props}>
      {children}
    </div>
  )
}

Card.displayName = 'Card'

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export const CardHeader: React.FC<CardHeaderProps> = ({ children, className = '', ...props }) => {
  const baseClass = 'border-b border-gray-200 pb-md mb-md'
  const finalClass = `${baseClass} ${className}`.trim()

  return (
    <div className={finalClass} {...props}>
      {children}
    </div>
  )
}

CardHeader.displayName = 'CardHeader'

export interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export const CardBody: React.FC<CardBodyProps> = ({ children, className = '', ...props }) => {
  return (
    <div className={className} {...props}>
      {children}
    </div>
  )
}

CardBody.displayName = 'CardBody'

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export const CardFooter: React.FC<CardFooterProps> = ({ children, className = '', ...props }) => {
  const baseClass = 'border-t border-gray-200 pt-md mt-md flex gap-md'
  const finalClass = `${baseClass} ${className}`.trim()

  return (
    <div className={finalClass} {...props}>
      {children}
    </div>
  )
}

CardFooter.displayName = 'CardFooter'
