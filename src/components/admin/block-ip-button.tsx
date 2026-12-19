'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Ban, Loader2, Undo2 } from 'lucide-react'

export function BlockIpButton({ ip, blocked }: { ip: string; blocked: boolean }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (ip === 'Unknown') return null

  const act = async () => {
    if (!blocked && !confirm(`Block ${ip}? Logins from this IP will be rejected.`)) return
    setBusy(true)
    setError('')
    try {
      const res = blocked
        ? await fetch(`/api/admin/blocked-ips?ip=${encodeURIComponent(ip)}`, { method: 'DELETE' })
        : await fetch('/api/admin/blocked-ips', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ip, reason: 'Blocked from Login Activity' }),
          })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed')
      router.refresh()
    } catch (e: any) {
      setError(e.message)
      alert(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button onClick={act} disabled={busy}
        className={`inline-flex items-center gap-1 text-xs rounded px-2 py-1 border transition-colors disabled:opacity-50 ${
          blocked
            ? 'text-white/70 border-white/20 hover:bg-white/10'
            : 'text-red-400 border-red-500/30 hover:bg-red-500/10'
        }`}>
        {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : blocked ? <Undo2 className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
        {blocked ? 'Unblock' : 'Block IP'}
      </button>
      {error && <span className="text-red-400 text-xs">{error}</span>}
    </span>
  )
}
