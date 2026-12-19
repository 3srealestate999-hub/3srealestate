import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(req: NextRequest) {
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
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard-3s/:path*', '/dashboard/:path*'],
}