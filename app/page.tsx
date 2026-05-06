'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (!email || !password) {
        setError('Email dan password wajib diisi')
        setLoading(false)
        return
      }

      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (!result?.ok) {
        setError('Email atau password salah. Silakan coba lagi.')
        setLoading(false)
        return
      }

      const response = await fetch('/api/auth/session')
      const session = await response.json()

      if (session?.user?.role === 'kasir') {
        window.location.href = '/kasir'
      } else if (session?.user?.role === 'dapur') {
        window.location.href = '/dapur'
      } else {
        window.location.href = '/customer'
      }
    } catch {
      setError('Terjadi kesalahan. Silakan coba lagi.')
      setLoading(false)
    }
  }

  const quickLogin = async (role: 'kasir' | 'dapur') => {
    const emails = { kasir: 'kasir@resto.local', dapur: 'dapur@resto.local' }
    setEmail(emails[role])
    setPassword('password123')
    setError(null)
    setLoading(true)

    try {
      const result = await signIn('credentials', {
        email: emails[role],
        password: 'password123',
        redirect: false,
      })

      if (!result?.ok) {
        setError('Login gagal. Pastikan database sudah di-seed.')
        setLoading(false)
        return
      }

      window.location.href = `/${role}`
    } catch {
      setError('Terjadi kesalahan saat login.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex" id="login-page">
      {/* Left Panel — Branding (Light) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-orange-50 via-white to-orange-100/50 relative overflow-hidden flex-col justify-between p-12 border-r border-orange-100">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-[0.06]">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#F97316" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Decorative Circles */}
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-orange-200/30" />
        <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-orange-100/50" />

        {/* Brand */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full" />
            <span className="text-gray-900 text-xl font-bold tracking-tight">RestoApp</span>
          </div>
          <p className="text-gray-500 text-sm">Sistem Pemesanan Restaurant</p>
        </div>

        {/* Center Content */}
        <div className="relative z-10 animate-fade-in">
          <h1 className="text-gray-900 text-4xl font-bold leading-tight mb-6">
            Kelola pesanan
            <br />
            <span className="text-orange-500">lebih cepat</span>
            <br />
            dan efisien.
          </h1>
          <p className="text-gray-500 text-base leading-relaxed max-w-md">
            Dashboard terintegrasi untuk Customer, Kasir, dan Dapur — memastikan setiap pesanan terproses dengan sempurna.
          </p>

          {/* Feature Pills */}
          <div className="flex flex-wrap gap-3 mt-8">
            {['Pemesanan Real-time', 'Multi-Dashboard', 'Status Tracking'].map((f) => (
              <span key={f} className="px-4 py-2 rounded-full bg-white text-gray-600 text-sm border border-orange-200 shadow-sm">
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10">
          <p className="text-gray-400 text-xs">© 2026 RestoApp · Project Database</p>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile Brand */}
          <div className="lg:hidden mb-10 text-center">
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full" />
              <span className="text-gray-900 text-2xl font-bold">RestoApp</span>
            </div>
            <p className="text-gray-500 text-sm">Sistem Pemesanan Restaurant</p>
          </div>

          {/* Login Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Selamat Datang</h2>
            <p className="text-gray-500 text-sm">Masuk ke dashboard Anda untuk memulai</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-6 px-4 py-3 rounded-lg bg-red-50 border border-red-200 animate-scale-in" id="login-error">
              <div className="flex items-center gap-3">
                <span className="text-red-500 flex-shrink-0">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </span>
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5" id="login-form">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@resto.local"
                disabled={loading}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent focus:bg-white transition-all duration-150 disabled:opacity-50"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent focus:bg-white transition-all duration-150 disabled:opacity-50"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              id="login-submit"
              className="w-full py-3 px-6 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-semibold text-sm rounded-lg transition-all duration-150 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Masuk...
                </span>
              ) : (
                'Masuk'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-8">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Quick Login</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Quick Login Cards */}
          <div className="space-y-3" id="quick-login">
            <button
              onClick={() => quickLogin('kasir')}
              disabled={loading}
              className="w-full flex items-center gap-4 p-4 rounded-lg border border-gray-200 bg-white hover:border-orange-300 hover:bg-orange-50/50 transition-all duration-150 group disabled:opacity-50 active:scale-[0.99]"
            >
              <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
                </svg>
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-semibold text-gray-900">Kasir</p>
                <p className="text-xs text-gray-500">kasir@resto.local</p>
              </div>
              <svg className="w-4 h-4 text-gray-300 group-hover:text-orange-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <button
              onClick={() => quickLogin('dapur')}
              disabled={loading}
              className="w-full flex items-center gap-4 p-4 rounded-lg border border-gray-200 bg-white hover:border-orange-300 hover:bg-orange-50/50 transition-all duration-150 group disabled:opacity-50 active:scale-[0.99]"
            >
              <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z" />
                </svg>
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-semibold text-gray-900">Dapur</p>
                <p className="text-xs text-gray-500">dapur@resto.local</p>
              </div>
              <svg className="w-4 h-4 text-gray-300 group-hover:text-orange-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Footer */}
          <p className="text-center text-xs text-gray-400 mt-8">
            Password demo: <span className="font-mono text-gray-500">password123</span>
          </p>
        </div>
      </div>
    </div>
  )
}
