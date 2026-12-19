import { NextRequest, NextResponse } from 'next/server'
import { sendLoginAlert } from '@/lib/notify'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    // Identity comes from the verified session, never from the request body
        const session = await auth()
        const role = session?.user?.role as string | undefined
        if (!session || !role || !['ADMIN', 'SUPER_ADMIN', 'AGENT'].includes(role)) {
          return NextResponse.json({ skipped: true })
        }
        const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'Unknown'

    const userAgent = req.headers.get('user-agent') || 'Unknown'

    // Free IP geolocation — no API key needed
    let location = 'Unknown'
    try {
      const geoRes = await fetch(`https://ipapi.co/${ip}/json/`)
      const geo = await geoRes.json()
      if (geo.city) {
        location = `${geo.city}, ${geo.region}, ${geo.country_name}`
      }
    } catch {}
    // Record in login history (shown on the super admin Login Activity page)
    try {
      await prisma.activityLog.create({
        data: {
          userId: session.user.id,
          action: 'LOGIN',
          entity: 'User',
          entityId: session.user.id,
          metadata: { ip, location, userAgent, email: session.user.email, role },
        },
      })
    } catch {}


    await sendLoginAlert({
      name: session.user.name || session.user.email || 'Unknown',
      email: session.user.email || 'Unknown',
      role: role.replace('_', ' '),
      ip,
      location,
      userAgent,
      time: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    })

    return NextResponse.json({ success: true })
  } catch (e) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}