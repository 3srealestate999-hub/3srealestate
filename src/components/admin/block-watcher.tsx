'use client'

import { useEffect } from 'react'

// Signs the user out within seconds if their IP gets blocked while logged in
export function BlockWatcher() {
  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch('/api/auth/status', { cache: 'no-store' })
        const data = await res.json()
        if (data.blocked) window.location.href = '/api/auth/session-ended'
      } catch {}
    }
    const id = setInterval(check, 10000)
    return () => clearInterval(id)
  }, [])
  return null
}
