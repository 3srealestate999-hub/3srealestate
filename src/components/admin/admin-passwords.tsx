'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, KeyRound, CheckCircle2, UserX, UserCheck } from 'lucide-react'

interface AdminUser {
  id: string
  name: string | null
  email: string
  role: string
  disabled?: boolean
}

function Row({ user }: { user: AdminUser }) {
  const router = useRouter()
  const [toggling, setToggling] = useState(false)
  const toggleDisabled = async () => {
    const next = !user.disabled
    if (next && !window.confirm('Disable ' + (user.name || user.email) + '? They will be signed out immediately and cannot log in until re-enabled.')) return
    setToggling(true)
    try {
      const res = await fetch('/api/admin/users/' + user.id + '/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disabled: next }),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Failed')
      router.refresh()
    } catch (e: any) {
      alert(e.message)
    } finally {
      setToggling(false)
    }
  }

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const inputCls = 'w-full bg-charcoal-800 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-gold-500 transition-colors'

  const submit = async () => {
    setMsg(null)
    if (password.length < 8) return setMsg({ ok: false, text: 'Minimum 8 characters' })
    if (password !== confirm) return setMsg({ ok: false, text: 'Passwords do not match' })
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/users/${user.id}/password`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to update')
      setMsg({ ok: true, text: 'Password updated' })
      setPassword('')
      setConfirm('')
    } catch (e: any) {
      setMsg({ ok: false, text: e.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-charcoal-900 border border-white/10 rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white font-semibold">{user.name || user.email}</p>
          <p className="text-white/40 text-xs">{user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          {user.disabled && <span className="text-xs text-red-400 border border-red-500/30 bg-red-500/10 rounded px-2 py-1">Disabled</span>}
          <span className="text-xs text-gold-400 border border-gold-500/20 bg-gold-500/10 rounded px-2 py-1">{user.role.replace('_', ' ')}</span>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <input type="password" autoComplete="new-password" value={password}
          onChange={(e) => setPassword(e.target.value)} placeholder="New password" className={inputCls} />
        <input type="password" autoComplete="new-password" value={confirm}
          onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm password" className={inputCls} />
      </div>
      <div className="flex items-center gap-4">
        <button onClick={submit} disabled={saving || !password}
          className="flex items-center gap-2 bg-gold-gradient text-white font-semibold px-5 py-2.5 rounded-lg shadow-gold transition-all disabled:opacity-60 text-sm">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : msg?.ok ? <CheckCircle2 className="w-4 h-4" /> : <KeyRound className="w-4 h-4" />}
          Change Password
        </button>
        {msg && <span className={`text-sm ${msg.ok ? 'text-green-400' : 'text-red-400'}`}>{msg.text}</span>}
      </div>
    </div>
  )
}

export function AdminPasswords({ users }: { users: AdminUser[] }) {
  if (users.length === 0) return <p className="text-white/40 text-sm">No admin accounts found.</p>
  return (
    <div className="space-y-4">
      {users.map((u) => <Row key={u.id} user={u} />)}
    </div>
  )
}
