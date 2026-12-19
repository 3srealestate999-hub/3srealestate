import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { getClientIp, isIpBlocked, isUserDisabled } from '@/lib/ip-block'

export const dynamic = 'force-dynamic'

// Polled by the dashboard so a blocked IP is signed out within seconds
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const blocked =
    !!session &&
    session.user.role !== 'SUPER_ADMIN' &&
    ((await isIpBlocked(getClientIp(req.headers))) || (await isUserDisabled(session.user.id)))
  return NextResponse.json({ blocked }, { headers: { 'Cache-Control': 'no-store' } })
}