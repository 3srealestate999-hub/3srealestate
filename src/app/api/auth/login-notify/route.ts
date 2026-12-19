import { NextRequest, NextResponse } from 'next/server'
import { sendLoginAlert } from '@/lib/notify'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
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

    await sendLoginAlert({
      name: body.name,
      email: body.email,
      role: body.role,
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