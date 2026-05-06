'use client'

import { useState, useEffect } from 'react'
import { Badge, Modal } from '@/components'

// Mock menu data (used when API is unavailable)
const MOCK_CATEGORIES = [
  {
    id: 'cat-1', name: 'Makanan Utama', sortOrder: 0, isActive: true,
    items: [
      { id: 'item-1', name: 'Nasi Goreng', description: 'Nasi goreng dengan telur, sayuran, dan bumbu rempah', price: '45000', isAvailable: true },
      { id: 'item-2', name: 'Soto Ayam', description: 'Sup ayam dengan kunyit, laos, dan rempah tradisional', price: '35000', isAvailable: true },
      { id: 'item-3', name: 'Sate Ayam', description: 'Daging ayam tusuk dengan bumbu kacang', price: '50000', isAvailable: true },
      { id: 'item-4', name: 'Gado-Gado', description: 'Sayuran segar dengan saus kacang spesial', price: '30000', isAvailable: true },
    ],
  },
  {
    id: 'cat-2', name: 'Minuman', sortOrder: 1, isActive: true,
    items: [
      { id: 'item-5', name: 'Es Teh', description: 'Teh icing segar', price: '8000', isAvailable: true },
      { id: 'item-6', name: 'Jeruk Nipis', description: 'Air jeruk nipis segar', price: '10000', isAvailable: true },
      { id: 'item-7', name: 'Kopi Tubruk', description: 'Kopi tradisional Indonesia', price: '12000', isAvailable: true },
    ],
  },
  {
    id: 'cat-3', name: 'Dessert', sortOrder: 2, isActive: true,
    items: [
      { id: 'item-8', name: 'Es Krim', description: 'Es krim vanila premium', price: '15000', isAvailable: true },
      { id: 'item-9', name: 'Lumpia Goreng', description: 'Lumpia dengan daging dan sayuran', price: '20000', isAvailable: true },
    ],
  },
]

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  notes: string
}

const FOOD_EMOJIS: Record<string, string> = {
  'Nasi Goreng': '🍛', 'Soto Ayam': '🍜', 'Sate Ayam': '🍢', 'Gado-Gado': '🥗',
  'Es Teh': '🧊', 'Jeruk Nipis': '🍋', 'Kopi Tubruk': '☕', 'Es Krim': '🍦', 'Lumpia Goreng': '🥟',
}

function formatRupiah(val: number) {
  return 'Rp ' + val.toLocaleString('id-ID')
}

type PaymentMethod = 'cash' | 'transfer' | 'qris'

export default function CustomerDashboard() {
  const [categories, setCategories] = useState(MOCK_CATEGORIES)
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [orderSubmitted, setOrderSubmitted] = useState(false)
  const [orderCode, setOrderCode] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [orderedItems, setOrderedItems] = useState<CartItem[]>([])
  const [orderedTotal, setOrderedTotal] = useState(0)
  const [showOrderConfirm, setShowOrderConfirm] = useState(false)
  const [customerName, setCustomerName] = useState('')

  // Try to fetch from API
  useEffect(() => {
    fetch('/api/menu?onlyAvailable=true')
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data?.categories?.length) {
          setCategories(res.data.categories)
        }
      })
      .catch(() => { /* use mock data */ })
  }, [])

  const filteredItems = activeCategory === 'all'
    ? categories.flatMap((c) => c.items.map((i) => ({ ...i, categoryName: c.name })))
    : categories.find((c) => c.id === activeCategory)?.items.map((i) => ({ ...i, categoryName: categories.find(c2 => c2.items.includes(i))?.name || '' })) || []

  const addToCart = (item: { id: string; name: string; price: string }) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id)
      if (existing) {
        return prev.map((c) => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c)
      }
      return [...prev, { id: item.id, name: item.name, price: Number(item.price), quantity: 1, notes: '' }]
    })
    setCartOpen(true)
  }

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) => prev.map((c) => {
      if (c.id !== id) return c
      const newQty = c.quantity + delta
      return newQty <= 0 ? c : { ...c, quantity: newQty }
    }))
  }

  const removeItem = (id: string) => setCart((prev) => prev.filter((c) => c.id !== id))

  const cartTotal = cart.reduce((sum, c) => sum + c.price * c.quantity, 0)
  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0)

  const submitOrder = async () => {
    const code = `ORD-${Date.now().toString(36).toUpperCase()}`
    setOrderedItems([...cart])
    setOrderedTotal(cartTotal)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((c) => ({ menuItemId: c.id, quantity: c.quantity, notes: c.notes || undefined })),
          paymentMethod,
          customerName: customerName.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (data.success) { setOrderCode(data.data.code || code) } else { setOrderCode(code) }
    } catch { setOrderCode(code) }
    setOrderSubmitted(true)
    setCart([])
    setCartOpen(false)
  }

  const printReceipt = () => {
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) return;
    const dateStr = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    const pmLabel = paymentMethod === 'cash' ? 'Tunai' : paymentMethod === 'transfer' ? 'Transfer Bank' : 'QRIS'
    const html = `
      <html>
        <head>
          <title>Struk Pesanan ${orderCode}</title>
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
          <div class="center" style="margin-bottom: 15px;">Struk Pemesanan Digital</div>
          <div class="flex"><span>Order:</span><span class="bold">${orderCode}</span></div>
          <div class="flex"><span>Waktu:</span><span>${dateStr} ${timeStr}</span></div>
          ${customerName.trim() ? `<div class="flex"><span>Pelanggan:</span><span class="bold">${customerName.trim()}</span></div>` : ''}
          <div class="flex"><span>Bayar Via:</span><span>${pmLabel}</span></div>
          <div class="divider"></div>
          <table>
            ${orderedItems.map(item => `
              <tr>
                <td colspan="3" class="bold">${item.name}</td>
              </tr>
              <tr>
                <td>${item.quantity}x</td>
                <td>Rp ${Number(item.price).toLocaleString('id-ID')}</td>
                <td class="right">Rp ${(Number(item.price) * item.quantity).toLocaleString('id-ID')}</td>
              </tr>
            `).join('')}
          </table>
          <div class="divider"></div>
          <div class="flex bold" style="font-size: 14px;"><span>TOTAL</span><span>Rp ${Number(orderedTotal).toLocaleString('id-ID')}</span></div>
          <div class="divider"></div>
          <div class="center" style="margin-top: 15px;">Tunjukkan struk ini ke kasir</div>
          <div class="center">Terima Kasih</div>
          <script>
            window.onload = () => { setTimeout(() => { window.print(); window.close(); }, 300); }
          </script>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  }

  // Order Confirmation — Receipt View
  if (orderSubmitted) {
    const pmLabel = paymentMethod === 'cash' ? 'Tunai' : paymentMethod === 'transfer' ? 'Transfer Bank' : 'QRIS'
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-lg max-w-md w-full animate-scale-in overflow-hidden">
          {/* Receipt Header */}
          <div className="bg-orange-500 px-8 py-6 text-center text-white">
            <div className="flex items-center justify-center gap-2 mb-1">
              <div className="w-2 h-2 bg-white rounded-full" />
              <span className="font-bold text-lg">RestoApp</span>
            </div>
            <p className="text-orange-100 text-xs">Struk Pemesanan Digital</p>
          </div>
          {/* Receipt Body */}
          <div className="px-8 py-6">
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              </div>
              <div><p className="font-bold text-gray-900">Pesanan Dikirim!</p><p className="text-xs text-gray-500">Tunjukkan struk ini ke kasir</p></div>
            </div>
            {/* Order Code */}
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 text-center mb-5">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Nomor Pesanan</p>
              <p className="text-xl font-bold text-orange-600 font-mono tracking-wide">{orderCode}</p>
            </div>
            {/* Meta */}
            <div className="grid grid-cols-2 gap-3 text-xs mb-5">
              <div className="bg-gray-50 rounded-lg p-3"><p className="text-gray-400 mb-0.5">Tanggal</p><p className="font-medium text-gray-800">{new Date().toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'})}</p></div>
              <div className="bg-gray-50 rounded-lg p-3"><p className="text-gray-400 mb-0.5">Pembayaran</p><p className="font-medium text-gray-800">{pmLabel}</p></div>
            </div>
            {/* Items */}
            <div className="border-t border-dashed border-gray-200 pt-4 mb-4">
              <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-3">Detail Pesanan</p>
              <div className="space-y-2">
                {orderedItems.map(i => (
                  <div key={i.id} className="flex justify-between text-sm">
                    <span className="text-gray-700">{i.name} <span className="text-gray-400">×{i.quantity}</span></span>
                    <span className="font-medium text-gray-900">{formatRupiah(i.price * i.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Total */}
            <div className="border-t border-gray-200 pt-4 flex justify-between items-center mb-6">
              <span className="font-bold text-gray-900">Total</span>
              <span className="text-xl font-bold text-orange-600">{formatRupiah(orderedTotal)}</span>
            </div>
            {/* Actions */}
            <div className="space-y-3">
              <button onClick={printReceipt} className="w-full py-3 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                Cetak Struk
              </button>
              <button onClick={() => { setOrderSubmitted(false); setPaymentMethod('cash'); setCustomerName('') }} className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors">Pesan Lagi</button>
            </div>
          </div>
          {/* Receipt Footer */}
          <div className="bg-gray-50 px-8 py-4 text-center border-t border-gray-100">
            <p className="text-[10px] text-gray-400">Sebutkan nomor pesanan atau tunjukkan struk ini ke kasir</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50" id="customer-page">
      {/* Top Bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 bg-orange-500 rounded-full" />
            <span className="text-lg font-bold text-gray-900">RestoApp</span>
          </div>
          <button
            onClick={() => setCartOpen(!cartOpen)}
            className="relative flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors text-sm font-medium"
            id="cart-toggle"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
            </svg>
            Keranjang
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-scale-in">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Hero */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Menu Hari Ini</h1>
          <p className="text-gray-500">Pilih hidangan favorit Anda dan pesan langsung</p>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 animate-fade-in">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-150 ${
              activeCategory === 'all'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-300 hover:text-orange-600'
            }`}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-150 ${
                activeCategory === cat.id
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-orange-300 hover:text-orange-600'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 stagger-children">
          {filteredItems.map((item) => {
            const inCart = cart.find((c) => c.id === item.id)
            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-orange-300 hover:shadow-md transition-all duration-200 group"
              >
                {/* Food Visual */}
                <div className="h-36 bg-gradient-to-br from-orange-50 to-orange-100/50 flex items-center justify-center relative overflow-hidden">
                  <span className="text-6xl group-hover:scale-110 transition-transform duration-300">
                    {FOOD_EMOJIS[item.name] || '🍽️'}
                  </span>
                  {!item.isAvailable && (
                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                      <span className="text-sm font-medium text-gray-500">Habis</span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-1">{item.name}</h3>
                  <p className="text-xs text-gray-500 mb-3 line-clamp-2">{item.description}</p>

                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-orange-600">
                      {formatRupiah(Number(item.price))}
                    </span>
                    {inCart ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:border-orange-400 hover:text-orange-500 transition-colors"
                        >
                          −
                        </button>
                        <span className="text-sm font-bold text-gray-900 w-6 text-center">{inCart.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart(item)}
                        disabled={item.isAvailable === false}
                        className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-all duration-150 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        + Tambah
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Cart Slide-over */}
      {cartOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setCartOpen(false)} />
          <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col animate-slide-in" id="cart-panel" style={{ animationName: 'slideIn', animationDirection: 'normal' }}>
            {/* Cart Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Keranjang</h2>
                <p className="text-xs text-gray-500">{cartCount} item</p>
              </div>
              <button onClick={() => setCartOpen(false)} className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors">
                ✕
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6">
              {cart.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-5xl mb-4">🛒</div>
                  <p className="text-gray-500 text-sm">Keranjang kosong</p>
                  <p className="text-gray-400 text-xs mt-1">Tambahkan menu untuk memulai</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div key={item.id} className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 text-sm">{item.name}</h4>
                          <p className="text-orange-600 text-sm font-medium">{formatRupiah(item.price)}</p>
                        </div>
                        <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 transition-colors text-xs">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <button onClick={() => updateQuantity(item.id, -1)} className="w-7 h-7 rounded-md border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:border-orange-400 text-sm transition-colors">−</button>
                          <span className="text-sm font-bold w-5 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="w-7 h-7 rounded-md bg-orange-500 text-white flex items-center justify-center text-sm hover:bg-orange-600 transition-colors">+</button>
                        </div>
                        <p className="font-bold text-gray-900 text-sm">{formatRupiah(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div className="border-t border-gray-100 p-6 space-y-4">
                {/* Payment Method */}
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Metode Pembayaran</p>
                  <div className="grid grid-cols-3 gap-2">
                    {([['cash','💵','Tunai'],['transfer','🏦','Transfer'],['qris','📱','QRIS']] as const).map(([val,icon,label]) => (
                      <button key={val} onClick={() => setPaymentMethod(val)}
                        className={`py-2.5 rounded-lg text-xs font-medium border transition-all ${
                          paymentMethod === val ? 'bg-orange-50 border-orange-400 text-orange-700' : 'bg-white border-gray-200 text-gray-600 hover:border-orange-300'
                        }`}>
                        <span className="block text-base mb-0.5">{icon}</span>{label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pt-1">
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Nama Pemesan / Meja <span className="text-red-500">*</span></label>
                  <input value={customerName} onChange={(e)=>setCustomerName(e.target.value)} placeholder="Contoh: Budi atau Meja 5" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all"/>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-sm text-gray-500">Total</span>
                  <span className="text-xl font-bold text-gray-900">{formatRupiah(cartTotal)}</span>
                </div>
                <button disabled={!customerName.trim()} onClick={() => setShowOrderConfirm(true)}
                  className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 disabled:text-gray-100 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors active:scale-[0.98] shadow-sm"
                  id="checkout-btn">Pesan Sekarang — {paymentMethod === 'cash' ? 'Tunai' : paymentMethod === 'transfer' ? 'Transfer' : 'QRIS'}
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Order Confirmation Modal */}
      <Modal isOpen={showOrderConfirm} onClose={() => setShowOrderConfirm(false)} title="Konfirmasi Pesanan">
        <div className="space-y-5">
          <div className="flex items-center gap-4 p-4 bg-orange-50 border border-orange-200 rounded-xl">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Kirim pesanan ini?</p>
              <p className="text-xs text-gray-600 mt-0.5">Pastikan pesanan sudah benar sebelum dikirim ke dapur.</p>
            </div>
          </div>

          {/* Order Items Preview */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 space-y-2 max-h-48 overflow-y-auto">
            {cart.map(item => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <span className="text-gray-700">{item.name} <span className="text-orange-600 text-xs bg-orange-100 px-1.5 py-0.5 rounded font-bold ml-1">×{item.quantity}</span></span>
                <span className="font-semibold text-gray-900">{formatRupiah(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          {/* Payment Method & Total */}
          <div className="bg-white rounded-xl border-2 border-orange-300 p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Pembayaran</span>
              <span className="text-sm font-semibold text-gray-900">{paymentMethod === 'cash' ? '💵 Tunai' : paymentMethod === 'transfer' ? '🏦 Transfer' : '📱 QRIS'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total</span>
              <span className="text-xl font-black text-orange-600">{formatRupiah(cartTotal)}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button onClick={() => setShowOrderConfirm(false)} className="flex-1 py-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl transition-colors text-sm">Batal</button>
            <button
              onClick={() => { setShowOrderConfirm(false); submitOrder(); }}
              className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold rounded-xl transition-all shadow-md text-sm flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
              Ya, Kirim Pesanan
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
