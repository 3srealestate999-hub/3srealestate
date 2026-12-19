// src/lib/auth.ts
import NextAuth from 'next-auth'
import type { AuthOptions } from 'next-auth'
import { getServerSession } from 'next-auth/next'
import { PrismaAdapter } from '@auth/prisma-adapter'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'
import { headers } from 'next/headers'
import { getClientIp, isIpBlocked, isUserDisabled } from './ip-block'

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || 'placeholder-client-id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'placeholder-client-secret',
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null

        // Reject logins from IPs the super admin has blocked
        const ip = getClientIp(req?.headers as any)

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        })

        if (!user || !user.password) return null

        // Blocked IPs cannot sign in (super admins are exempt so they can't be locked out)
        if (user.role !== 'SUPER_ADMIN' && (await isIpBlocked(ip))) return null
        // Disabled accounts cannot sign in
        if (user.role !== 'SUPER_ADMIN' && (await isUserDisabled(user.id))) return null

        const valid = await bcrypt.compare(credentials.password, user.password)
        if (!valid) {
          // Record failed attempts against staff accounts (shown in Login Activity)
          if (['ADMIN', 'SUPER_ADMIN', 'AGENT'].includes(user.role)) {
            await prisma.activityLog
              .create({
                data: {
                  userId: user.id,
                  action: 'LOGIN_FAILED',
                  entity: 'User',
                  entityId: user.id,
                  metadata: { ip, userAgent: String((req?.headers as any)?.['user-agent'] || 'Unknown'), email: user.email, role: user.role },
                },
              })
              .catch(() => {})
          }
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        } as any
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.id = (user as any).id
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        ;(session.user as any).role = token.role
        ;(session.user as any).id = token.id
      }
      return session
    },
  },
}

// v5-style helper: works as `await auth()` in server components / route handlers
// Sessions from blocked IPs are treated as signed out, immediately
export const auth = async () => {
  const session = await getServerSession(authOptions)
  if (!session) return session
  try {
    if (session.user.role !== 'SUPER_ADMIN') {
      if (await isIpBlocked(getClientIp(headers()))) return null
      if (await isUserDisabled(session.user.id)) return null
    }
  } catch {}
  return session
}

// NextAuth v4 request handler — used directly in the API route
export const handlers = NextAuth(authOptions)