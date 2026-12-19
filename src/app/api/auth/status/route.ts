import { NextRequest, NextResponse } from 'next/server'
import { getClientIp, isIpBlocked } from '@/lib/ip-block'

export const dynamic = 'force-dynamic'

// Polled by the dashboard so a blocked IP is signed out within seconds
export async function GET(req: NextRequest) {
  const blocked = await isIpBlocked(getClientIp(req.headers))
  return NextResponse.json({ blocked }, { headers: { 'Cache-Control': 'no-store' } })
}
