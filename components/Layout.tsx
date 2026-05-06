'use client'

import React, { useState } from 'react'

export interface NavbarProps {
  title?: string
  children?: React.ReactNode
}

export const Navbar: React.FC<NavbarProps> = ({ title, children }) => {
  return (
    <nav className="bg-gray-900 text-white px-lg py-md shadow-md">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{title || 'Resto App'}</h1>
        <div className="flex items-center gap-lg">{children}</div>
      </div>
    </nav>
  )
}

Navbar.displayName = 'Navbar'

export interface SidebarProps {
  items: Array<{
    id: string
    label: string
    icon?: React.ReactNode
    href?: string
    onClick?: () => void
  }>
  activeId?: string
}

export const Sidebar: React.FC<SidebarProps> = ({ items, activeId }) => {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={`bg-gray-900 text-white transition-all duration-180 flex flex-col ${
        collapsed ? 'w-20' : 'w-56'
      }`}
    >
      {/* Collapse Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="p-lg hover:bg-gray-800 transition-colors border-b border-gray-800"
      >
        <svg
          className="w-5 h-5 mx-auto"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d={collapsed ? 'M9 5l7 7-7 7' : 'M15 19l-7-7 7-7'}
          />
        </svg>
      </button>

      {/* Menu Items */}
      <nav className="flex-1 overflow-y-auto">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={item.onClick}
            className={`w-full px-lg py-md flex items-center gap-md transition-colors border-l-4 ${
              activeId === item.id
                ? 'bg-orange-500 border-orange-500'
                : 'border-transparent hover:bg-gray-800'
            }`}
          >
            {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
            {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
          </button>
        ))}
      </nav>
    </aside>
  )
}

Sidebar.displayName = 'Sidebar'

export interface LayoutProps {
  children: React.ReactNode
  navbar?: React.ReactNode
  sidebar?: React.ReactNode
}

export const Layout: React.FC<LayoutProps> = ({ children, navbar, sidebar }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {navbar && <>{navbar}</>}
      <div className="flex flex-1">
        {sidebar && <>{sidebar}</>}
        <main className="flex-1 overflow-auto p-2xl">{children}</main>
      </div>
    </div>
  )
}

Layout.displayName = 'Layout'
