import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { setUserDisabled } from '@/lib/ip-block'

// SUPER_ADMIN only: disable/enable an ADMIN or AGENT account.
// Disabling ends their sessions and blocks login, regardless of IP.
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session || session.user.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const body = await req.json().catch(() => null)
  if (typeof body?.disabled !== 'boolean') {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
  const target = await prisma.user.findUnique({ where: { id: params.id } })
  if (!target || !['ADMIN', 'AGENT'].includes(target.role)) {
    return NextResponse.json({ error: 'Admin user not found' }, { status: 404 })
  }
  await setUserDisabled(target.id, body.disabled)
  return NextResponse.json({ success: true })
}
