import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  const sessionToken =
    req.cookies.get('next-auth.session-token')?.value ||
    req.cookies.get('__Secure-next-auth.session-token')?.value

  // Redirect old /admin path to 404
  if (pathname.startsWith('/admin')) {
    return NextResponse.redirect(new URL('/404', req.url))
  }

  if (pathname.startsWith('/dashboard-3s') || pathname.startsWith('/dashboard')) {
    if (!sessionToken) {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    // Runs on every dashboard request (including client-side navigations):
    // if this session's IP was blocked by the super admin, end the session now.
    try {
      const fwd = req.headers.get('x-forwarded-for')
      const res = await fetch(new URL('/api/auth/status', req.url), {
        headers: {
          cookie: req.headers.get('cookie') || '',
          ...(fwd ? { 'x-forwarded-for': fwd } : {}),
          ...(req.headers.get('x-real-ip') ? { 'x-real-ip': req.headers.get('x-real-ip')! } : {}),
        },
        cache: 'no-store',
      })
      const data = await res.json()
      if (data?.blocked) return NextResponse.redirect(new URL('/api/auth/session-ended', req.url))
    } catch {}
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard-3s/:path*', '/dashboard/:path*'],
}