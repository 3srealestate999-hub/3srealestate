import { NextRequest, NextResponse } from 'next/server'

// Clears the NextAuth session cookies and sends the user to the login page.
// Used when a signed-in user's IP has been blocked by the super admin.
export async function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL('/login', req.url))
  for (const name of [
    'next-auth.session-token',
    '__Secure-next-auth.session-token',
    'next-auth.callback-url',
    '__Secure-next-auth.callback-url',
    'next-auth.csrf-token',
    '__Host-next-auth.csrf-token',
  ]) {
    res.cookies.set(name, '', { maxAge: 0, path: '/' })
  }
  return res
}
