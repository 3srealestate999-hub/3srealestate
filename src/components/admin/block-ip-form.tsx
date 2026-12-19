'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Ban, Loader2 } from 'lucide-react'

export function BlockIpForm() {
  const router = useRouter()
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const submit = async () => {
    setBusy(true)
    setMsg(null)
    try {
      const res = await fetch('/api/admin/blocked-ips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip: value, reason: 'Blocked manually' }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed')
      setMsg({ ok: true, text: `Blocked ${data.count} IP(s)` })
      setValue('')
      router.refresh()
    } catch (e: any) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input value={value} onChange={(e) => setValue(e.target.value)}
          placeholder="Block IPs manually - separate several with commas or spaces"
          className="flex-1 bg-charcoal-800 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/30 text-sm focus:outline-none focus:border-gold-500" />
        <button onClick={submit} disabled={busy || !value.trim()}
          className="inline-flex items-center gap-1 text-sm rounded-lg px-4 py-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 disabled:opacity-50">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Ban className="w-4 h-4" />}
          Block
        </button>
      </div>
      {msg && <p className={`text-xs ${msg.ok ? 'text-green-400' : 'text-red-400'}`}>{msg.text}</p>}
    </div>
  )
}
