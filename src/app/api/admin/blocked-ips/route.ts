import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getBlockedIps, saveBlockedIps, isValidIp } from '@/lib/ip-block'

async function guard() {
  const session = await auth()
  return session && session.user.role === 'SUPER_ADMIN' ? session : null
}

// Block one or many IPs: { ip } or { ips: [...] } (also comma/space separated text)
export async function POST(req: NextRequest) {
  if (!(await guard())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const body = await req.json().catch(() => null)
  const raw: string[] = Array.isArray(body?.ips)
    ? body.ips
    : String(body?.ip ?? '').split(/[\s,;]+/)
  const ips = Array.from(new Set(raw.map((s) => String(s).trim()).filter(Boolean)))
  const reason = typeof body?.reason === 'string' ? body.reason.slice(0, 200) : undefined

  if (ips.length === 0) return NextResponse.json({ error: 'Enter at least one IP address' }, { status: 400 })
  const invalid = ips.filter((ip) => !isValidIp(ip))
  if (invalid.length) {
    return NextResponse.json({ error: 'Invalid IP address: ' + invalid.join(', ') }, { status: 400 })
  }

  // Super admins are exempt from IP blocks, so blocking a shared IP never locks you out
  const list = await getBlockedIps()
  for (const ip of ips) {
    if (!list.some((b) => b.ip === ip)) {
      list.push({ ip, reason, blockedAt: new Date().toISOString() })
    }
  }
  await saveBlockedIps(list)
  return NextResponse.json({ success: true, count: ips.length })
}
// Unblock an IP
export async function DELETE(req: NextRequest) {
  if (!(await guard())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const ip = req.nextUrl.searchParams.get('ip') || ''
  const list = await getBlockedIps()
  await saveBlockedIps(list.filter((b) => b.ip !== ip))
  return NextResponse.json({ success: true })
}
