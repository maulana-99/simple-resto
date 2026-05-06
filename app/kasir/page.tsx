'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Badge, Modal, Button } from '@/components'

const FALLBACK_MENU_ITEMS = [
  { id: 'item-1', name: 'Nasi Goreng', price: 45000, cat: 'Makanan' },
  { id: 'item-2', name: 'Soto Ayam', price: 35000, cat: 'Makanan' },
  { id: 'item-3', name: 'Sate Ayam', price: 50000, cat: 'Makanan' },
  { id: 'item-4', name: 'Gado-Gado', price: 30000, cat: 'Makanan' },
  { id: 'item-5', name: 'Es Teh', price: 8000, cat: 'Minuman' },
  { id: 'item-6', name: 'Jeruk Nipis', price: 10000, cat: 'Minuman' },
  { id: 'item-7', name: 'Kopi Tubruk', price: 12000, cat: 'Minuman' },
  { id: 'item-8', name: 'Es Krim', price: 15000, cat: 'Dessert' },
  { id: 'item-9', name: 'Lumpia Goreng', price: 20000, cat: 'Dessert' },
]

// Mock orders for display
const MOCK_ORDERS = [
  { id: '1', code: 'ORD-A041', status: 'preparing', total: '45000', notes: 'Pedas level 2', createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(), items: [{ nameSnapshot: 'Nasi Goreng', quantity: 1, unitPrice: '45000', status: 'preparing' }] },
  { id: '2', code: 'ORD-A040', status: 'ready', total: '43000', notes: null, createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(), items: [{ nameSnapshot: 'Soto Ayam', quantity: 1, unitPrice: '35000', status: 'ready' }, { nameSnapshot: 'Es Teh', quantity: 1, unitPrice: '8000', status: 'ready' }] },
  { id: '3', code: 'ORD-A039', status: 'pending', total: '50000', notes: 'Tanpa kacang', createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(), items: [{ nameSnapshot: 'Sate Ayam', quantity: 1, unitPrice: '50000', status: 'pending' }] },
  { id: '4', code: 'ORD-A038', status: 'confirmed', total: '25000', notes: null, createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(), items: [{ nameSnapshot: 'Gado-Gado', quantity: 1, unitPrice: '25000', status: 'pending' }] },
  { id: '5', code: 'ORD-A037', status: 'completed', total: '68000', notes: null, createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(), items: [{ nameSnapshot: 'Nasi Goreng', quantity: 1, unitPrice: '45000', status: 'served' }, { nameSnapshot: 'Kopi Tubruk', quantity: 1, unitPrice: '12000', status: 'served' }] },
  { id: '6', code: 'ORD-A036', status: 'completed', total: '55000', notes: null, createdAt: new Date(Date.now() - 1000 * 60 * 70).toISOString(), items: [{ nameSnapshot: 'Soto Ayam', quantity: 1, unitPrice: '35000', status: 'served' }, { nameSnapshot: 'Lumpia Goreng', quantity: 1, unitPrice: '20000', status: 'served' }] },
]

type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled'

const formatRupiah = (val: string | number) => {
  return 'Rp ' + Number(val).toLocaleString('id-ID')
}

const printReceipt = (order: any) => {
  const printWindow = window.open('', '_blank', 'width=400,height=600');
  if (!printWindow) return;
  const html = `
    <html>
      <head>
        <title>Struk Pesanan ${order.code}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Courier+Prime&display=swap');
          body { font-family: 'Courier Prime', monospace; font-size: 12px; margin: 0; padding: 20px; width: 300px; color: #000; }
          .center { text-align: center; }
          .bold { font-weight: bold; }
          .divider { border-top: 1px dashed #000; margin: 10px 0; }
          .flex { display: flex; justify-content: space-between; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { text-align: left; vertical-align: top; padding: 2px 0; }
          .right { text-align: right; }
          @media print {
            body { width: 100%; margin: 0; padding: 0; }
            @page { margin: 0; }
          }
        </style>
      </head>
      <body>
        <div class="center bold" style="font-size: 16px; margin-bottom: 5px;">RESTO APP</div>
        <div class="center" style="margin-bottom: 15px;">Jl. Contoh Resto No. 123</div>
        <div class="flex"><span>Order:</span><span class="bold">${order.code}</span></div>
        <div class="flex"><span>Waktu:</span><span>${new Date().toLocaleString('id-ID')}</span></div>
        ${order.customerName ? `<div class="flex"><span>Pelanggan:</span><span class="bold">${order.customerName}</span></div>` : ''}
        <div class="divider"></div>
        <table>
          ${order.items.map((item: any) => `
            <tr>
              <td colspan="3" class="bold">${item.nameSnapshot || item.name}</td>
            </tr>
            <tr>
              <td>${item.quantity}x</td>
              <td>Rp ${Number(item.unitPrice || item.price).toLocaleString('id-ID')}</td>
              <td class="right">Rp ${(Number(item.unitPrice || item.price) * item.quantity).toLocaleString('id-ID')}</td>
            </tr>
          `).join('')}
        </table>
        <div class="divider"></div>
        <div class="flex bold" style="font-size: 14px;"><span>TOTAL</span><span>Rp ${Number(order.total).toLocaleString('id-ID')}</span></div>
        <div class="divider"></div>
        <div class="center" style="margin-top: 15px;">Terima Kasih</div>
        <div class="center">Atas Kunjungan Anda</div>
        <script>
          window.onload = () => { setTimeout(() => { window.print(); window.close(); }, 300); }
        </script>
      </body>
    </html>
  `;
  printWindow.document.write(html);
  printWindow.document.close();
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Baru saja'
  if (mins < 60) return `${mins} menit lalu`
  const hrs = Math.floor(mins / 60)
  return `${hrs} jam lalu`
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Menunggu', confirmed: 'Dikonfirmasi', preparing: 'Dimasak',
  ready: 'Siap', completed: 'Selesai', cancelled: 'Dibatalkan',
}

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" /></svg>
  )},
  { id: 'orders', label: 'Pesanan', icon: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" /></svg>
  )},
  { id: 'neworder', label: 'Buat Pesanan', icon: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.5v15m7.5-7.5h-15" /></svg>
  )},
]

export default function KasirDashboard() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [mounted, setMounted] = useState(false)
  const [orders, setOrders] = useState(MOCK_ORDERS)
  const [activeTab, setActiveTab] = useState<string>('all')
  const [activeSection, setActiveSection] = useState('dashboard')
  const [selectedOrder, setSelectedOrder] = useState<typeof MOCK_ORDERS[0] | null>(null)
  const [cancelModal, setCancelModal] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  // Payment confirmation
  const [payModal, setPayModal] = useState(false)
  // Payment order state
  const [payOrder, setPayOrder] = useState<typeof MOCK_ORDERS[0] | null>(null)
  const [payMethod, setPayMethod] = useState<'cash'|'transfer'|'qris'>('cash')
  const [payAmount, setPayAmount] = useState('')
  // New order from kasir
  const [kasirCart, setKasirCart] = useState<{id:string,name:string,price:number,qty:number}[]>([])
  const [kasirOrderName, setKasirOrderName] = useState('')
  const [lookupCode, setLookupCode] = useState('')
  const [lookupResult, setLookupResult] = useState<string>('')
  // Confirmation modals
  const [completeModal, setCompleteModal] = useState(false)
  const [successModal, setSuccessModal] = useState(false)
  const [successData, setSuccessData] = useState<{code:string,total:string,method:string,change:number} | null>(null)
  // Dynamic menu items from API
  const [menuItems, setMenuItems] = useState(FALLBACK_MENU_ITEMS)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/')
  }, [status, router])

  const refreshOrders = useCallback(() => {
    fetch('/api/orders?limit=20')
      .then(r => r.json())
      .then(res => {
        if (res.success && res.data?.orders?.length) {
          setOrders(res.data.orders)
        }
      })
      .catch(() => {})
  }, [])

  // Fetch real orders on mount
  useEffect(() => {
    setMounted(true)
    refreshOrders()
  }, [refreshOrders])

  // Fetch real menu items from API
  useEffect(() => {
    fetch('/api/menu?onlyAvailable=true')
      .then(r => r.json())
      .then(res => {
        if (res.success && res.data?.categories?.length) {
          const items = res.data.categories.flatMap((cat: any) =>
            (cat.items || []).map((item: any) => ({
              id: item.id,
              name: item.name,
              price: Math.round(Number(item.price)),
              cat: cat.name,
            }))
          )
          if (items.length > 0) setMenuItems(items)
        }
      })
      .catch(() => { /* use fallback */ })
  }, [])

  const updateOrderStatus = useCallback(async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await res.json()
      if (data.success) {
        refreshOrders()
      }
    } catch { /* ignore */ }
  }, [refreshOrders])

  const cancelOrder = useCallback(async (orderId: string, reason: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, actor: 'kasir' }),
      })
      const data = await res.json()
      if (data.success) {
        refreshOrders()
      }
    } catch { /* ignore */ }
  }, [refreshOrders])

  const filteredOrders = orders
    .filter(o => activeTab === 'all' || o.status === activeTab)
    .filter(o => o.code.toLowerCase().includes(searchQuery.toLowerCase()))

  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    active: orders.filter(o => ['confirmed', 'preparing', 'ready'].includes(o.status)).length,
    completed: orders.filter(o => o.status === 'completed').length,
    revenue: orders.filter(o => o.status === 'completed').reduce((s, o) => s + Number(o.total), 0),
  }

  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin w-8 h-8 border-3 border-orange-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex bg-gray-50" id="kasir-page">
      {/* Sidebar — Light */}
      <aside className="w-60 bg-white border-r border-gray-200 flex flex-col flex-shrink-0 hidden lg:flex">
        <div className="px-5 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 bg-orange-500 rounded-full" />
            <span className="text-gray-900 font-bold text-base">RestoApp</span>
          </div>
          <p className="text-gray-400 text-xs mt-1">Kasir Dashboard</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {SIDEBAR_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                activeSection === item.id
                  ? 'bg-orange-50 text-orange-600 border border-orange-200'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-100">
          <button
            onClick={() => signOut({ redirect: true, callbackUrl: '/' })}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
            </svg>
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-6 lg:px-8 h-16 flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="text-lg font-bold text-gray-900">
              {activeSection === 'dashboard' ? 'Dashboard' : 'Daftar Pesanan'}
            </h1>
            <p className="text-xs text-gray-500">{today}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-gray-900">{session?.user?.name || 'Kasir'}</p>
              <p className="text-xs text-gray-500">Kasir</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-bold">
              KS
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {activeSection === 'dashboard' && (
            <div className="animate-fade-in space-y-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Pesanan Hari Ini</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                  <p className="text-xs text-green-600 mt-1">+12% dari kemarin</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Pendapatan</p>
                  <p className="text-2xl font-bold text-gray-900">{formatRupiah(stats.revenue)}</p>
                  <p className="text-xs text-green-600 mt-1">+8% dari kemarin</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Antrian Aktif</p>
                  <p className="text-3xl font-bold text-orange-500">{stats.active}</p>
                  <p className="text-xs text-gray-500 mt-1">{stats.pending} menunggu konfirmasi</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Selesai</p>
                  <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
                  <p className="text-xs text-gray-500 mt-1">hari ini</p>
                </div>
              </div>

              {/* Recent Orders */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900">Pesanan Terkini</h2>
                  <button onClick={() => setActiveSection('orders')} className="text-sm text-orange-500 hover:text-orange-600 font-medium no-underline">
                    Lihat Semua →
                  </button>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100">
                          <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Kode</th>
                          <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Item</th>
                          <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Total</th>
                          <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Waktu</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 5).map((order) => (
                          <tr
                            key={order.id}
                            onClick={() => { setSelectedOrder(order); setActiveSection('orders') }}
                            className="border-b border-gray-50 hover:bg-orange-50/50 cursor-pointer transition-colors"
                          >
                            <td className="px-5 py-3.5">
                              <span className="text-sm font-semibold text-orange-500">{order.code}</span>
                            </td>
                            <td className="px-5 py-3.5">
                              <span className="text-sm text-gray-700">
                                {order.items.map(i => i.nameSnapshot).join(', ')}
                              </span>
                            </td>
                            <td className="px-5 py-3.5">
                              <Badge status={order.status as OrderStatus}>
                                {STATUS_LABELS[order.status] || order.status}
                              </Badge>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <span className="text-sm font-medium text-gray-900">{formatRupiah(order.total)}</span>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <span className="text-xs text-gray-500">{mounted ? timeAgo(order.createdAt) : '...'}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'orders' && (
            <div className="animate-fade-in flex flex-col gap-6 h-[calc(100vh-160px)]">
              {/* Filters & Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
                <div className="flex flex-wrap items-center gap-2 overflow-x-auto">
                  {['all', 'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap ${
                        activeTab === tab
                          ? 'bg-orange-500 text-white shadow-sm'
                          : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-300'
                      }`}
                    >
                      {tab === 'all' ? 'Semua' : STATUS_LABELS[tab]}
                      {tab !== 'all' && (
                        <span className="ml-1 text-xs opacity-70">
                          ({orders.filter(o => o.status === tab).length})
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-64 flex-shrink-0">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  </span>
                  <input
                    type="text"
                    placeholder="Cari kode pesanan..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Split Layout: List + Detail */}
              <div className="flex gap-6 flex-1 min-h-0">
                {/* LEFT: Orders List */}
                <div className="flex-1 bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col shadow-sm">
                  <div className="flex-1 overflow-y-auto">
                    {filteredOrders.length === 0 ? (
                      <div className="p-12 text-center flex flex-col items-center justify-center h-full">
                        <div className="text-4xl mb-3">📋</div>
                        <p className="text-gray-500 text-sm">Tidak ada pesanan</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-100">
                        {filteredOrders.map((order) => (
                          <div
                            key={order.id}
                            onClick={() => setSelectedOrder(order)}
                            className={`p-4 cursor-pointer transition-all duration-200 border-l-4 ${
                              selectedOrder?.id === order.id
                                ? 'border-l-orange-500 bg-orange-50 hover:bg-orange-50'
                                : 'border-l-transparent hover:bg-gray-50'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <span className="text-xs font-bold text-orange-600 bg-orange-100 px-2 py-1 rounded">
                                {order.code}
                                {order.customerName && <span className="ml-1.5 px-1 bg-white rounded text-gray-700 border border-orange-200">👤 {order.customerName}</span>}
                              </span>
                              <span className="text-xs text-gray-500 flex-shrink-0">{mounted ? timeAgo(order.createdAt) : '...'}</span>
                            </div>
                            <div className="mb-2">
                              <Badge status={order.status as OrderStatus}>
                                {STATUS_LABELS[order.status] || order.status}
                              </Badge>
                            </div>
                            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                              {order.items.map(i => `${i.nameSnapshot} ×${i.quantity}`).join(', ')}
                            </p>
                            <p className="text-sm font-bold text-gray-900">{formatRupiah(order.total)}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT: Order Detail & Actions */}
                {selectedOrder ? (
                  <div className="w-96 bg-gradient-to-br from-orange-50 to-white rounded-2xl border border-orange-200 overflow-hidden flex flex-col shadow-sm">
                    {/* Detail Header */}
                    <div className="px-6 py-5 border-b border-orange-100 bg-white">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="text-xs font-bold text-orange-600 uppercase tracking-wider mb-1">Kode Order</p>
                          <p className="text-lg font-black text-orange-600">{selectedOrder.code}</p>
                          {selectedOrder.customerName && (
                            <p className="text-sm font-bold text-gray-700 mt-1">👤 {selectedOrder.customerName}</p>
                          )}
                        </div>
                        <Badge status={selectedOrder.status as OrderStatus}>
                          {STATUS_LABELS[selectedOrder.status] || selectedOrder.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500">Dibuat {mounted ? timeAgo(selectedOrder.createdAt) : '...'}</p>
                    </div>

                    {/* Items Detail */}
                    <div className="flex-1 overflow-y-auto px-6 py-5">
                      <p className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-3">Item Pesanan</p>
                      <div className="space-y-2 mb-6">
                        {selectedOrder.items.map((item, i) => (
                          <div key={i} className="flex justify-between items-center p-3 bg-white rounded-xl border border-gray-100">
                            <div>
                              <p className="text-sm font-semibold text-gray-900">{item.nameSnapshot}</p>
                              <p className="text-xs text-gray-500">{formatRupiah(item.unitPrice)}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-bold text-orange-600 bg-orange-100 px-2 py-1 rounded-md">×{item.quantity}</p>
                              <p className="text-sm font-bold text-gray-900 mt-1">{formatRupiah(Number(item.unitPrice) * item.quantity)}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {selectedOrder.notes && (
                        <div className="p-3 bg-yellow-50 rounded-xl border border-yellow-200 mb-4">
                          <p className="text-xs font-bold text-yellow-700 mb-1">📝 Catatan</p>
                          <p className="text-xs text-yellow-700">{selectedOrder.notes}</p>
                        </div>
                      )}

                      {/* Total */}
                      <div className="p-4 bg-white rounded-xl border-2 border-orange-300 mb-6">
                        <p className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Total Pembayaran</p>
                        <p className="text-3xl font-black text-orange-600">{formatRupiah(selectedOrder.total)}</p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="px-6 py-5 border-t border-orange-100 bg-white space-y-3">
                      <button
                        onClick={() => printReceipt(selectedOrder)}
                        className="w-full py-3 bg-white border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-bold rounded-xl transition-all hover:bg-gray-50 flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                        Cetak Struk
                      </button>
                      {selectedOrder.status === 'pending' && (
                        <button
                          onClick={() => { setPayOrder(selectedOrder); setPayMethod('cash'); setPayAmount(''); setPayModal(true) }}
                          className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 group"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          Konfirmasi & Bayar
                        </button>
                      )}
                      {selectedOrder.status === 'ready' && (
                        <button
                          onClick={() => setCompleteModal(true)}
                          className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 group"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                          Tandai Selesai
                        </button>
                      )}
                      {!['completed', 'cancelled'].includes(selectedOrder.status) && (
                        <button
                          onClick={() => { setSelectedOrder(selectedOrder); setCancelModal(true) }}
                          className="w-full py-3 bg-white border-2 border-red-300 hover:border-red-400 text-red-600 hover:text-red-700 font-bold rounded-xl transition-all hover:bg-red-50 flex items-center justify-center gap-2"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                          Batalkan Order
                        </button>
                      )}
                      {['completed', 'cancelled'].includes(selectedOrder.status) && (
                        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-center">
                          <p className="text-sm font-semibold text-gray-600">Order {selectedOrder.status === 'completed' ? 'Selesai' : 'Dibatalkan'}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="w-96 bg-gray-50 rounded-2xl border border-gray-200 border-dashed flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl mb-2">👇</div>
                      <p className="text-sm font-medium text-gray-500">Pilih pesanan untuk melihat detail</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* === BUAT PESANAN Section === */}
          {activeSection === 'neworder' && (
            <div className="animate-fade-in space-y-6">
              {/* Lookup */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-100/50 to-transparent rounded-bl-full -z-10"></div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-500 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Cari Pesanan Customer</h2>
                    <p className="text-sm text-gray-500">Konfirmasi pesanan dari aplikasi customer</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    </span>
                    <input value={lookupCode} onChange={e=>setLookupCode(e.target.value)} placeholder="Masukkan kode pesanan (Misal: ORD-A041)" className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all"/>
                  </div>
                  <button onClick={()=>{ const found = orders.find(o=>o.code.toLowerCase()===lookupCode.trim().toLowerCase()); if(found){setPayOrder(found);setPayMethod('cash');setPayAmount('');setPayModal(true);setLookupResult('')}else{setLookupResult('Pesanan tidak ditemukan')} }} className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-xl transition-colors shadow-sm flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    Cari & Bayar
                  </button>
                </div>
                {lookupResult && <p className="text-sm text-red-500 font-medium mt-3 bg-red-50 p-2.5 rounded-lg border border-red-100 flex items-center gap-2"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>{lookupResult}</p>}
              </div>

              {/* Kasir Manual Order */}
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">Menu Restoran</h2>
                      <p className="text-sm text-gray-500">Buat pesanan langsung di kasir</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {menuItems.map(mi=>{ const inCart=kasirCart.find(c=>c.id===mi.id); return (
                      <button key={mi.id} onClick={()=>{ setKasirCart(prev=>{ const ex=prev.find(c=>c.id===mi.id); if(ex) return prev.map(c=>c.id===mi.id?{...c,qty:c.qty+1}:c); return [...prev,{id:mi.id,name:mi.name,price:mi.price,qty:1}] }) }}
                        className={`p-4 rounded-xl border-2 text-left transition-all duration-200 relative overflow-hidden group ${inCart?'border-orange-500 bg-orange-50 shadow-sm transform -translate-y-0.5':'border-gray-100 hover:border-orange-300 hover:bg-orange-50/50'}`}>
                        {inCart && <div className="absolute top-2 right-2 bg-orange-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center animate-pulse">{inCart.qty}</div>}
                        <p className="font-bold text-gray-900 mb-1">{mi.name}</p>
                        <p className="text-orange-600 font-semibold text-sm">{formatRupiah(mi.price)}</p>
                      </button>
                    )})}
                  </div>
                </div>

                <div className="w-full lg:w-[400px]">
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-6">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                      <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-500 flex items-center justify-center">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-gray-900">Keranjang Kasir</h2>
                        <p className="text-sm text-gray-500">{kasirCart.length} item dipilih</p>
                      </div>
                    </div>

                    {kasirCart.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                          <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                        </div>
                        <p className="text-gray-500 text-sm">Keranjang masih kosong</p>
                      </div>
                    ) : (
                      <div className="flex flex-col h-full">
                        <div className="space-y-3 mb-6 max-h-[400px] overflow-y-auto pr-1">
                          {kasirCart.map(c=>(
                            <div key={c.id} className="flex items-center justify-between group bg-white p-3 rounded-xl border border-gray-100 hover:border-orange-200 shadow-sm transition-all">
                              <div>
                                <p className="text-sm font-bold text-gray-900">{c.name}</p>
                                <p className="text-xs text-gray-500 mt-0.5">{formatRupiah(c.price)} × {c.qty}</p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-orange-600 text-sm">{formatRupiah(c.price*c.qty)}</span>
                                <button onClick={()=>setKasirCart(p=>p.filter(x=>x.id!==c.id))} className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-auto">
                          <div className="mb-4 pt-2">
                            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Nama Pemesan / Meja <span className="text-red-500">*</span></label>
                            <input value={kasirOrderName} onChange={(e)=>setKasirOrderName(e.target.value)} placeholder="Contoh: Budi atau Meja 5" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all"/>
                          </div>
                          <div className="flex justify-between items-end mb-4 pt-4 border-t border-dashed border-gray-200">
                            <span className="font-bold text-gray-500 uppercase tracking-widest text-xs">Total Pembayaran</span>
                            <span className="text-2xl font-black text-orange-600">{formatRupiah(kasirCart.reduce((s,c)=>s+c.price*c.qty,0))}</span>
                          </div>
                          <button disabled={!kasirOrderName.trim()} onClick={async()=>{
                            try{
                              const res=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:kasirCart.map(c=>({menuItemId:c.id,quantity:c.qty})), customerName: kasirOrderName.trim()})})
                              const data=await res.json()
                              if(data.success){ refreshOrders(); setKasirCart([]); setKasirOrderName(''); const newOrd=data.data; setPayOrder({id:newOrd.id,code:newOrd.code,status:newOrd.status,total:String(newOrd.total||kasirCart.reduce((s,c)=>s+c.price*c.qty,0)),notes:newOrd.notes||null,createdAt:newOrd.createdAt||new Date().toISOString(),items:newOrd.items||kasirCart.map(c=>({nameSnapshot:c.name,quantity:c.qty,unitPrice:String(c.price),status:'pending'}))}); setPayMethod('cash'); setPayAmount(''); setPayModal(true) }
                            }catch{}
                          }} className="w-full py-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:from-gray-400 disabled:to-gray-500 disabled:shadow-none disabled:cursor-not-allowed text-white font-bold text-lg rounded-xl transition-all shadow-lg hover:shadow-orange-500/25 flex items-center justify-center gap-2 group">
                            Buat & Proses Pembayaran
                            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Cancel Modal */}
      <Modal isOpen={cancelModal} onClose={() => { setCancelModal(false); setCancelReason('') }} title="Batalkan Pesanan">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Pesanan <strong className="text-gray-900">{selectedOrder?.code}</strong> akan dibatalkan.</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Alasan pembatalan</label>
            <input value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Contoh: pelanggan berubah pikiran" className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent" />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" size="sm" onClick={() => { setCancelModal(false); setCancelReason('') }}>Tidak, kembali</Button>
            <Button variant="danger" size="sm" onClick={() => { if (selectedOrder) cancelOrder(selectedOrder.id, cancelReason); setCancelModal(false); setCancelReason('') }}>Ya, batalkan</Button>
          </div>
        </div>
      </Modal>

      {/* Payment Confirmation Modal */}
      <Modal isOpen={payModal} onClose={() => setPayModal(false)} title="Konfirmasi Pembayaran" size="lg">
        {payOrder && (
          <div className="space-y-6">
            {/* Order Summary Card */}
            <div className="bg-gradient-to-br from-orange-50 to-white rounded-2xl p-6 border border-orange-200 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-xs font-bold text-orange-600 uppercase tracking-wider mb-1.5">Kode Order</p>
                  <p className="text-xl font-black text-orange-600">{payOrder.code}</p>
                </div>
                <Badge status={payOrder.status as OrderStatus}>{STATUS_LABELS[payOrder.status]||payOrder.status}</Badge>
              </div>
              <div className="space-y-0 bg-white rounded-xl p-4 mb-5 max-h-44 overflow-y-auto border border-gray-100">
                {payOrder.items.map((it,i)=>(
                  <div key={i} className="flex justify-between items-center text-sm py-3 border-b border-gray-100 last:border-b-0">
                    <span className="text-gray-700 font-medium">{it.nameSnapshot} <span className="text-orange-600 text-xs bg-orange-100 px-2 py-0.5 rounded-md ml-1.5 font-bold">×{it.quantity}</span></span>
                    <span className="text-gray-900 font-semibold">{formatRupiah(Number(it.unitPrice)*it.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center p-4 bg-orange-100 rounded-xl border border-orange-300">
                <span className="font-bold text-gray-700 text-xs uppercase tracking-wider">Total Pembayaran</span>
                <span className="text-2xl font-black text-orange-600">{formatRupiah(payOrder.total)}</span>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div>
              <p className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-3">Pilih Metode Pembayaran</p>
              <div className="grid grid-cols-3 gap-3">
                {([['cash','💵','Tunai'],['transfer','🏦','Transfer'],['qris','📱','QRIS']] as const).map(([v,icon,label])=>(
                  <button key={v} onClick={()=>{setPayMethod(v);setPayAmount('')}} className={`py-5 px-3 rounded-xl text-sm font-bold border-2 transition-all duration-200 relative overflow-hidden group ${payMethod===v?'bg-orange-50 border-orange-500 text-orange-700 shadow-md':'bg-white border-gray-200 text-gray-500 hover:border-orange-300 hover:bg-orange-50/30'}`}>
                    {payMethod === v && <div className="absolute inset-0 bg-orange-500/5 animate-pulse"></div>}
                    <span className="block text-2xl mb-2 group-hover:scale-110 transition-transform relative">{icon}</span>
                    <span className="relative text-xs font-semibold">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Cash Payment Input */}
            {payMethod === 'cash' && (
              <div className="animate-fade-in space-y-5 bg-gray-50 rounded-2xl p-6 border border-gray-200">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-3">Uang Diterima dari Customer</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-lg">Rp</span>
                    <input type="number" value={payAmount} onChange={e=>setPayAmount(e.target.value)} placeholder="0" className="w-full pl-12 pr-4 py-4 bg-white border border-gray-300 rounded-xl text-2xl font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all" />
                  </div>
                </div>

                {/* Quick Amount Buttons */}
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5">Pilih Nominal Cepat</p>
                  <div className="grid grid-cols-4 gap-2.5">
                    {[50000,100000,150000,200000].map(amt=>(
                      <button key={amt} onClick={()=>setPayAmount(String(amt))} className="py-3 bg-white hover:bg-orange-50 border border-gray-300 hover:border-orange-400 rounded-xl text-sm font-bold text-gray-700 hover:text-orange-600 transition-all shadow-sm">{(amt/1000).toFixed(0)}.000</button>
                    ))}
                  </div>
                  <button onClick={()=>setPayAmount(String(payOrder.total))} className="w-full mt-3 py-3 bg-orange-100 hover:bg-orange-200 border border-orange-300 rounded-xl text-sm font-bold text-orange-700 transition-all">Uang Pas</button>
                </div>

                {/* Change Display */}
                {Number(payAmount) > 0 && (
                  <div className={`rounded-xl p-5 text-center animate-fade-in transition-all ${Number(payAmount) >= Number(payOrder.total) ? 'bg-green-50 border-2 border-green-300' : 'bg-red-50 border-2 border-red-300'}`}>
                    <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${Number(payAmount) >= Number(payOrder.total) ? 'text-green-600' : 'text-red-600'}`}>{Number(payAmount) >= Number(payOrder.total) ? '✓ Kembalian' : '✗ Kurang'}</p>
                    <p className={`text-3xl font-black ${Number(payAmount) >= Number(payOrder.total) ? 'text-green-600' : 'text-red-600'}`}>{formatRupiah(Math.abs(Number(payAmount) - Number(payOrder.total)))}</p>
                  </div>
                )}
              </div>
            )}

            {/* Transfer/QRIS Info */}
            {payMethod !== 'cash' && (
              <div className="animate-fade-in bg-blue-50 border-2 border-blue-300 rounded-2xl p-6 text-center shadow-sm">
                <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <p className="text-sm font-bold text-blue-900 mb-1">{payMethod==='transfer'?'Menunggu Transfer':'QRIS Siap Discan'}</p>
                <p className="text-xs text-blue-700">Pastikan pembayaran diterima sebelum konfirmasi</p>
              </div>
            )}

            {/* Confirm Button */}
            <button
              disabled={payMethod==='cash' && Number(payAmount) < Number(payOrder.total)}
              onClick={async()=>{
                const newStatus = 'confirmed';
                await updateOrderStatus(payOrder.id, newStatus);
                const change = payMethod === 'cash' ? Number(payAmount) - Number(payOrder.total) : 0;
                setSuccessData({
                  code: payOrder.code,
                  total: payOrder.total,
                  method: payMethod === 'cash' ? 'Tunai' : payMethod === 'transfer' ? 'Transfer' : 'QRIS',
                  change,
                });
                setPayModal(false);
                setPayOrder(null);
                setSuccessModal(true);
                refreshOrders();
              }}
              className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-300 disabled:to-gray-400 disabled:text-gray-500 disabled:cursor-not-allowed text-white text-lg font-black rounded-xl transition-all duration-300 shadow-lg disabled:shadow-none flex items-center justify-center gap-2.5 group"
            >
              <svg className={`w-6 h-6 transition-all ${payMethod==='cash' && Number(payAmount) < Number(payOrder.total) ? 'opacity-40' : 'group-hover:scale-110'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
              Konfirmasi Pembayaran
            </button>
          </div>
        )}
      </Modal>

      {/* Complete Order Confirmation Modal */}
      <Modal isOpen={completeModal} onClose={() => setCompleteModal(false)} title="Tandai Pesanan Selesai">
        <div className="space-y-5">
          <div className="flex items-center gap-4 p-4 bg-green-50 border border-green-200 rounded-xl">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Selesaikan pesanan ini?</p>
              <p className="text-xs text-gray-600 mt-0.5">Pesanan <strong className="text-green-700">{selectedOrder?.code}</strong> akan ditandai sebagai selesai dan tidak dapat diubah lagi.</p>
            </div>
          </div>
          {selectedOrder && (
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total</span>
                <span className="text-lg font-black text-gray-900">{formatRupiah(selectedOrder.total)}</span>
              </div>
              <p className="text-xs text-gray-500">{selectedOrder.items.map(i => `${i.nameSnapshot} ×${i.quantity}`).join(', ')}</p>
            </div>
          )}
          <div className="flex gap-3 pt-1">
            <button onClick={() => setCompleteModal(false)} className="flex-1 py-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl transition-colors text-sm">Batal</button>
            <button onClick={async () => { if (selectedOrder) { await updateOrderStatus(selectedOrder.id, 'completed'); refreshOrders(); } setCompleteModal(false); }} className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-xl transition-all shadow-md text-sm flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
              Ya, Selesaikan
            </button>
          </div>
        </div>
      </Modal>

      {/* Payment Success Modal */}
      <Modal isOpen={successModal} onClose={() => setSuccessModal(false)} title="">
        <div className="text-center space-y-5 py-2">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto animate-scale-in">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
          </div>
          <div>
            <h3 className="text-xl font-black text-gray-900 mb-1">Pembayaran Berhasil!</h3>
            <p className="text-sm text-gray-500">Transaksi telah dikonfirmasi</p>
          </div>
          {successData && (
            <div className="bg-gray-50 rounded-xl p-5 space-y-3 text-left border border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Kode Order</span>
                <span className="text-sm font-bold text-orange-600">{successData.code}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Metode</span>
                <span className="text-sm font-semibold text-gray-900">{successData.method}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total</span>
                <span className="text-lg font-black text-gray-900">{formatRupiah(successData.total)}</span>
              </div>
              {successData.method === 'Tunai' && successData.change > 0 && (
                <div className="flex justify-between items-center pt-3 border-t border-dashed border-gray-300">
                  <span className="text-xs font-bold text-green-600 uppercase tracking-wider">Kembalian</span>
                  <span className="text-2xl font-black text-green-600">{formatRupiah(successData.change)}</span>
                </div>
              )}
            </div>
          )}
          <button
            onClick={() => { setSuccessModal(false); setSuccessData(null); }}
            className="w-full py-3.5 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-xl transition-all shadow-md text-base"
          >
            Selesai
          </button>
        </div>
      </Modal>
    </div>
  )
}
