import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

// SUPER_ADMIN only: reset the password of an ADMIN or AGENT account
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session || session.user.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  const password = body?.password
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return NextResponse.json({ error: 'Password must be 8-128 characters' }, { status: 400 })
  }

  const target = await prisma.user.findUnique({ where: { id: params.id } })
  if (!target || !['ADMIN', 'AGENT'].includes(target.role)) {
    return NextResponse.json({ error: 'Admin user not found' }, { status: 404 })
  }

  await prisma.user.update({
    where: { id: target.id },
    data: { password: await bcrypt.hash(password, 12) },
  })

  return NextResponse.json({ success: true })
}
