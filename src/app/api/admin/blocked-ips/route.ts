import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getBlockedIps, saveBlockedIps, getClientIp, isValidIp } from '@/lib/ip-block'

async function guard() {
  const session = await auth()
  return session && session.user.role === 'SUPER_ADMIN' ? session : null
}

// Block an IP
export async function POST(req: NextRequest) {
  if (!(await guard())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const body = await req.json().catch(() => null)
  const ip = typeof body?.ip === 'string' ? body.ip.trim() : ''
  const reason = typeof body?.reason === 'string' ? body.reason.slice(0, 200) : undefined

  if (!isValidIp(ip)) return NextResponse.json({ error: 'Invalid IP address' }, { status: 400 })
  if (ip === getClientIp(req.headers)) {
    return NextResponse.json({ error: "You can't block your own current IP" }, { status: 400 })
  }

  const list = await getBlockedIps()
  if (!list.some((b) => b.ip === ip)) {
    list.push({ ip, reason, blockedAt: new Date().toISOString() })
    await saveBlockedIps(list)
  }
  return NextResponse.json({ success: true })
}

// Unblock an IP
export async function DELETE(req: NextRequest) {
  if (!(await guard())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const ip = req.nextUrl.searchParams.get('ip') || ''
  const list = await getBlockedIps()
  await saveBlockedIps(list.filter((b) => b.ip !== ip))
  return NextResponse.json({ success: true })
}
