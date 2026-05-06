import NextAuth, { type DefaultSession } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { users } from '@/db/schema'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      role: 'kasir' | 'dapur'
      fullName: string | null
    } & DefaultSession['user']
  }

  interface User {
    role: 'kasir' | 'dapur'
    fullName: string | null
  }
}

declare module '@auth/core/jwt' {
  interface JWT {
    id: string
    role: 'kasir' | 'dapur'
    fullName: string | null
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        const email = String(credentials.email ?? '').trim().toLowerCase()
        const password = String(credentials.password ?? '')
        if (!email || !password) return null

        const [row] = await db
          .select()
          .from(users)
          .where(eq(users.email, email))
          .limit(1)
        if (!row) return null

        const ok = await bcrypt.compare(password, row.passwordHash)
        if (!ok) return null

        return {
          id: row.id,
          email: row.email,
          name: row.fullName ?? row.email,
          fullName: row.fullName,
          role: row.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string
        token.role = user.role
        token.fullName = user.fullName
      }
      return token
    },
    async session({ session, token }) {
      session.user.id = token.id
      session.user.role = token.role
      session.user.fullName = token.fullName
      return session
    },
    authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl
      const isStaff = pathname.startsWith('/kasir') || pathname.startsWith('/dapur')
      if (!isStaff) return true
      if (!session?.user) return false
      if (pathname.startsWith('/kasir')) return session.user.role === 'kasir'
      if (pathname.startsWith('/dapur')) return session.user.role === 'dapur'
      return true
    },
  },
})
