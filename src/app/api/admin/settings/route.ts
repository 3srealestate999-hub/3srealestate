import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function POST(req: NextRequest) {
  const session = await auth()
  // Only ADMIN and SUPER_ADMIN can change settings
  if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role as string)) {
    return NextResponse.json({ error: 'Not authorized to change settings' }, { status: 403 })
  }
  const body = await req.json()
  await Promise.all(
    Object.entries(body)
      .filter(([key]) => !['blocked_ips', 'disabled_users'].includes(key)) // managed only via /api/admin/blocked-ips
      .map(([key, value]) =>
      prisma.siteSettings.upsert({
        where: { key },
        update: { value: value as string },
        create: { key, value: value as string },
      })
    )
  )
  revalidatePath('/', 'layout')
  return NextResponse.json({ success: true })
}
