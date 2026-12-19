'use client'

import { useState } from 'react'
import { Loader2, KeyRound, CheckCircle2 } from 'lucide-react'

export function MyPasswordForm() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const inputCls = 'w-full bg-charcoal-800 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-gold-500 transition-colors'

  const submit = async () => {
    setMsg(null)
    if (next.length < 8) return setMsg({ ok: false, text: 'Minimum 8 characters' })
    if (next !== confirm) return setMsg({ ok: false, text: 'Passwords do not match' })
    setSaving(true)
    try {
      const res = await fetch('/api/admin/account/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to update')
      setMsg({ ok: true, text: 'Password updated' })
      setCurrent('')
      setNext('')
      setConfirm('')
    } catch (e: any) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-charcoal-900 border border-white/10 rounded-xl p-6 space-y-4">
      <p className="text-white font-semibold">Your Super Admin Password</p>
      <input type="password" autoComplete="current-password" value={current}
        onChange={(e) => setCurrent(e.target.value)} placeholder="Current password" className={inputCls} />
      <div className="grid sm:grid-cols-2 gap-3">
        <input type="password" autoComplete="new-password" value={next}
          onChange={(e) => setNext(e.target.value)} placeholder="New password" className={inputCls} />
        <input type="password" autoComplete="new-password" value={confirm}
          onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm new password" className={inputCls} />
      </div>
      <div className="flex items-center gap-4">
        <button onClick={submit} disabled={saving || !current || !next}
          className="flex items-center gap-2 bg-gold-gradient text-white font-semibold px-5 py-2.5 rounded-lg shadow-gold transition-all disabled:opacity-60 text-sm">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : msg?.ok ? <CheckCircle2 className="w-4 h-4" /> : <KeyRound className="w-4 h-4" />}
          Change My Password
        </button>
        {msg && <span className={`text-sm ${msg.ok ? 'text-green-400' : 'text-red-400'}`}>{msg.text}</span>}
      </div>
    </div>
  )
}
