'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Badge, Modal } from '@/components'

const MOCK_KITCHEN_ORDERS = [
  {
    id: '1', code: 'ORD-A041', status: 'confirmed', createdAt: new Date(Date.now() - 1000 * 60 * 3).toISOString(), notes: 'Pedas level 2',
    items: [{ id: 'i1', nameSnapshot: 'Nasi Goreng', quantity: 2, status: 'pending', notes: 'Extra pedas' }, { id: 'i2', nameSnapshot: 'Es Teh', quantity: 2, status: 'pending', notes: null }],
  },
  {
    id: '2', code: 'ORD-A040', status: 'preparing', createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(), notes: null,
    items: [{ id: 'i3', nameSnapshot: 'Soto Ayam', quantity: 1, status: 'preparing', notes: null }, { id: 'i4', nameSnapshot: 'Sate Ayam', quantity: 1, status: 'pending', notes: 'Tanpa kacang' }],
  },
  {
    id: '3', code: 'ORD-A039', status: 'preparing', createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(), notes: 'Untuk meja 5',
    items: [{ id: 'i5', nameSnapshot: 'Gado-Gado', quantity: 1, status: 'ready', notes: null }, { id: 'i6', nameSnapshot: 'Jeruk Nipis', quantity: 3, status: 'preparing', notes: null }],
  },
  {
    id: '4', code: 'ORD-A038', status: 'confirmed', createdAt: new Date(Date.now() - 1000 * 60 * 1).toISOString(), notes: null,
    items: [{ id: 'i7', nameSnapshot: 'Kopi Tubruk', quantity: 2, status: 'pending', notes: 'Gula sedikit' }],
  },
]

type ItemStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled'

const ITEM_STATUS_LABELS: Record<string, string> = {
  pending: 'Menunggu', preparing: 'Dimasak', ready: 'Siap', served: 'Disajikan', cancelled: 'Dibatalkan',
}

function getElapsedMinutes(dateStr: string) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000)
}

function getTimerColor(mins: number) {
  if (mins < 5) return 'text-green-600'
  if (mins < 10) return 'text-yellow-600'
  return 'text-red-600'
}

function getTimerBg(mins: number) {
  if (mins < 5) return 'bg-green-50'
  if (mins < 10) return 'bg-yellow-50'
  return 'bg-red-50'
}

export default function DapurDashboard() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [orders, setOrders] = useState(MOCK_KITCHEN_ORDERS)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [mounted, setMounted] = useState(false)
  const [, setTick] = useState(0)
  // Confirmation modals
  const [confirmAction, setConfirmAction] = useState<{type:'cook'|'ready'|'allReady', orderId:string, orderCode:string, itemId?:string, itemName?:string} | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/')
  }, [status, router])

  const refreshOrders = useCallback(async () => {
    try {
      const [confRes, prepRes] = await Promise.all([
        fetch('/api/orders?status=confirmed&limit=20').then(r => r.json()),
        fetch('/api/orders?status=preparing&limit=20').then(r => r.json()),
      ])
      const confirmed = confRes.success ? (confRes.data?.orders || []) : []
      const preparing = prepRes.success ? (prepRes.data?.orders || []) : []
      const merged = [...confirmed, ...preparing]
      if (merged.length > 0 || confRes.success || prepRes.success) {
        setOrders(merged)
      }
    } catch { /* use mock/current data */ }
  }, [])

  useEffect(() => {
    setMounted(true)
    refreshOrders()
  }, [refreshOrders])

  // Auto-refresh every 10s + timer tick
  useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1)
      refreshOrders()
    }, 10000)
    return () => clearInterval(interval)
  }, [refreshOrders])

  const updateItemStatus = useCallback(async (orderId: string, itemId: string, newStatus: ItemStatus) => {
    // Optimistic update
    setOrders(prev => prev.map(order => {
      if (order.id !== orderId) return order
      return {
        ...order,
        items: order.items.map(item => item.id === itemId ? { ...item, status: newStatus } : item),
      }
    }))
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId, status: newStatus }),
      })
      refreshOrders()
    } catch { /* keep optimistic state */ }
  }, [refreshOrders])

  const markOrderReady = useCallback(async (orderId: string) => {
    // Optimistic update
    setOrders(prev => prev.map(order => {
      if (order.id !== orderId) return order
      return {
        ...order,
        status: 'ready',
        items: order.items.map(item => ({ ...item, status: 'ready' })),
      }
    }))
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ready' }),
      })
      refreshOrders()
    } catch { /* keep optimistic state */ }
  }, [refreshOrders])

  const activeOrders = orders.filter(o => ['confirmed', 'preparing'].includes(o.status))
  const readyOrders = orders.filter(o => o.status === 'ready')

  const stats = {
    pending: orders.reduce((s, o) => s + o.items.filter(i => i.status === 'pending').length, 0),
    preparing: orders.reduce((s, o) => s + o.items.filter(i => i.status === 'preparing').length, 0),
    ready: readyOrders.length,
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50" id="dapur-page">
      {/* Top Bar — Light */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-pulse-soft" />
              <span className="font-bold text-base text-gray-900">Dapur</span>
            </div>
            <span className="text-gray-400 text-sm hidden sm:block">Kitchen Display System</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Stats Pills */}
            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                <span className="text-xs font-medium text-yellow-700">{stats.preparing} Dimasak</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg">
                <div className="w-2 h-2 bg-gray-400 rounded-full" />
                <span className="text-xs font-medium text-gray-600">{stats.pending} Antrian</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <span className="text-xs font-medium text-green-700">{stats.ready} Siap</span>
              </div>
            </div>

            {/* View Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-0.5">
              <button
                onClick={() => setView('grid')}
                className={`p-2 rounded-md transition-colors ${view === 'grid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button
                onClick={() => setView('list')}
                className={`p-2 rounded-md transition-colors ${view === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>

            <button
              onClick={() => signOut({ redirect: true, callbackUrl: '/' })}
              className="text-gray-400 hover:text-red-500 p-2 transition-colors"
              title="Keluar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="p-6">
        {/* Ready Banner */}
        {readyOrders.length > 0 && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse-soft" />
              <span className="text-green-700 font-semibold text-sm">
                {readyOrders.length} pesanan siap disajikan
              </span>
              <div className="flex gap-2 ml-auto">
                {readyOrders.map(o => (
                  <span key={o.id} className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-lg border border-green-200">
                    {o.code}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {activeOrders.length === 0 && readyOrders.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 animate-fade-in">
            <div className="text-6xl mb-6">👨‍🍳</div>
            <h2 className="text-xl font-bold text-gray-700 mb-2">Tidak ada pesanan aktif</h2>
            <p className="text-gray-400 text-sm">Pesanan baru akan muncul di sini secara otomatis</p>
          </div>
        )}

        {/* Orders Grid */}
        <div className={view === 'grid'
          ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 stagger-children'
          : 'space-y-4 stagger-children'
        }>
          {activeOrders.map((order) => {
            const elapsed = getElapsedMinutes(order.createdAt)
            const allItemsReady = order.items.every(i => i.status === 'ready')

            return (
              <div
                key={order.id}
                className={`flex flex-col h-full bg-white rounded-xl border overflow-hidden transition-all duration-300 shadow-sm ${
                  elapsed >= 10
                    ? 'border-red-300 ring-1 ring-red-100'
                    : elapsed >= 5
                    ? 'border-yellow-300 ring-1 ring-yellow-100'
                    : 'border-gray-200'
                }`}
              >
                {/* Card Header */}
                <div className="px-5 py-4 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-base font-bold text-orange-500">{order.code}</span>
                      <Badge status={order.status === 'confirmed' ? 'confirmed' : 'preparing'}>
                        {order.status === 'confirmed' ? 'Baru' : 'Dimasak'}
                      </Badge>
                    </div>
                    <div className={`flex items-center gap-1.5 text-sm font-mono font-bold px-2 py-1 rounded-md ${mounted ? getTimerColor(elapsed) : 'text-gray-400'} ${mounted ? getTimerBg(elapsed) : 'bg-gray-100'}`}>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {mounted ? `${elapsed}m` : '--m'}
                    </div>
                  </div>
                  {order.customerName && (
                    <div className="mt-2.5">
                      <span className="text-xs font-bold text-gray-700 bg-gray-100 border border-gray-200 px-2 py-1 rounded-md">👤 {order.customerName}</span>
                    </div>
                  )}
                </div>

                {/* Items */}
                <div className="p-4 space-y-3 flex-1">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-medium text-gray-900 truncate">{item.nameSnapshot}</span>
                          <span className="text-xs text-gray-400 flex-shrink-0">×{item.quantity}</span>
                        </div>
                        {item.notes && (
                          <p className="text-xs text-orange-500 truncate">📝 {item.notes}</p>
                        )}
                      </div>

                      {/* Item Status Actions */}
                      <div className="flex-shrink-0">
                        {item.status === 'pending' && (
                          <button
                            onClick={() => updateItemStatus(order.id, item.id, 'preparing')}
                            className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold rounded-lg transition-colors"
                          >
                            Mulai Masak
                          </button>
                        )}
                        {item.status === 'preparing' && (
                          <button
                            onClick={() => updateItemStatus(order.id, item.id, 'ready')}
                            className="px-3 py-1.5 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 text-xs font-semibold rounded-lg transition-colors"
                          >
                            Siap ✓
                          </button>
                        )}
                        {item.status === 'ready' && (
                          <span className="px-2.5 py-1 text-xs font-semibold rounded-md bg-green-100 text-green-700 border border-green-200">
                            ✓ Siap
                          </span>
                        )}
                        {item.status === 'cancelled' && (
                          <span className="px-2.5 py-1 text-xs font-semibold rounded-md bg-red-100 text-red-700 border border-red-200">
                            Batal
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Card Footer Notes */}
                {order.notes && (
                  <div className="px-4 pb-3">
                    <p className="text-xs text-gray-500 bg-gray-50 border border-gray-100 rounded-md px-3 py-2">
                      💬 {order.notes}
                    </p>
                  </div>
                )}

                {/* Mark All Ready */}
                {allItemsReady && (
                  <div className="px-4 pb-4">
                    <button
                      onClick={() => setConfirmAction({type:'allReady', orderId:order.id, orderCode:order.code})}
                      className="w-full py-2.5 bg-green-600 hover:bg-green-500 text-white text-sm font-semibold rounded-lg transition-colors active:scale-[0.98]"
                    >
                      ✓ Semua Siap — Kirim ke Kasir
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </main>

      {/* Confirmation Modal */}
      <Modal isOpen={!!confirmAction} onClose={() => setConfirmAction(null)} title={
        confirmAction?.type === 'cook' ? 'Mulai Memasak?' :
        confirmAction?.type === 'ready' ? 'Tandai Item Siap?' : 'Kirim ke Kasir?'
      }>
        <div className="space-y-5">
          {confirmAction?.type === 'cook' && (
            <div className="flex items-center gap-4 p-4 bg-red-50 border border-red-200 rounded-xl">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">🍳</span>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Mulai masak <strong className="text-red-700">{confirmAction.itemName}</strong>?</p>
                <p className="text-xs text-gray-600 mt-0.5">Order <strong className="text-orange-600">{confirmAction.orderCode}</strong> — Status item akan berubah menjadi "Dimasak"</p>
              </div>
            </div>
          )}
          {confirmAction?.type === 'ready' && (
            <div className="flex items-center gap-4 p-4 bg-green-50 border border-green-200 rounded-xl">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Tandai <strong className="text-green-700">{confirmAction.itemName}</strong> siap?</p>
                <p className="text-xs text-gray-600 mt-0.5">Order <strong className="text-orange-600">{confirmAction.orderCode}</strong> — Item ini sudah selesai dimasak</p>
              </div>
            </div>
          )}
          {confirmAction?.type === 'allReady' && (
            <div className="flex items-center gap-4 p-4 bg-green-50 border border-green-200 rounded-xl">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">📤</span>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Kirim pesanan ke kasir?</p>
                <p className="text-xs text-gray-600 mt-0.5">Semua item pada order <strong className="text-orange-600">{confirmAction.orderCode}</strong> akan ditandai siap dan dikirim ke kasir.</p>
              </div>
            </div>
          )}
          <div className="flex gap-3 pt-1">
            <button onClick={() => setConfirmAction(null)} className="flex-1 py-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl transition-colors text-sm">Batal</button>
            <button
              onClick={async () => {
                if (!confirmAction) return;
                if (confirmAction.type === 'cook' && confirmAction.itemId) {
                  await updateItemStatus(confirmAction.orderId, confirmAction.itemId, 'preparing');
                } else if (confirmAction.type === 'ready' && confirmAction.itemId) {
                  await updateItemStatus(confirmAction.orderId, confirmAction.itemId, 'ready');
                } else if (confirmAction.type === 'allReady') {
                  await markOrderReady(confirmAction.orderId);
                }
                setConfirmAction(null);
              }}
              className={`flex-1 py-3 text-white font-bold rounded-xl transition-all shadow-md text-sm flex items-center justify-center gap-2 ${
                confirmAction?.type === 'cook'
                  ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
                  : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
              }`}
            >
              {confirmAction?.type === 'cook' ? '🍳 Ya, Mulai Masak' : confirmAction?.type === 'ready' ? '✓ Ya, Siap' : '✓ Ya, Kirim'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
