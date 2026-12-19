import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { getBlockedIps } from '@/lib/ip-block'
import { BlockIpButton } from '@/components/admin/block-ip-button'
import { BlockIpForm } from '@/components/admin/block-ip-form'

export const metadata: Metadata = { title: 'Login Activity | 3S Admin' }
export const dynamic = 'force-dynamic'

export default async function LoginActivityPage() {
  const session = await auth()
  if (!session || session.user.role !== 'SUPER_ADMIN') redirect('/dashboard-3s')

  const logs = await prisma.activityLog.findMany({
    where: { action: { in: ['LOGIN', 'LOGIN_FAILED'] } },
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: { user: { select: { name: true, email: true, role: true } } },
  })

  const blocked = await getBlockedIps()
  const blockedSet = new Set(blocked.map((b) => b.ip))

  // Flag a login when that user has never logged in from this IP before
  const seen = new Map<string, Set<string>>()
  const rows = [...logs].reverse().map((l) => {
    const m = (l.metadata || {}) as Record<string, string>
    const ip = m.ip || 'Unknown'
    const set = seen.get(l.userId) ?? new Set<string>()
    const failed = l.action === 'LOGIN_FAILED'
    const isNew = !failed && seen.has(l.userId) && !set.has(ip)
    if (!failed) set.add(ip)
    seen.set(l.userId, set)
    return { l, m, ip, isNew, failed }
  }).reverse()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-white">Login Activity</h1>
        <p className="text-white/40 text-sm mt-1">Recent admin and agent logins and failed attempts (last 200). Block any IP to stop it logging in.</p>
      </div>
      <div className="bg-charcoal-900 border border-white/10 rounded-xl p-4 space-y-2">
        <p className="text-white font-semibold text-sm">Blocked IPs ({blocked.length})</p>
        <BlockIpForm />
        {blocked.length === 0 && <p className="text-white/40 text-sm">No IPs blocked.</p>}
        {blocked.map((b) => (
          <div key={b.ip} className="flex items-center justify-between text-sm text-white/80">
            <span><span className="font-mono">{b.ip}</span> <span className="text-white/40 text-xs">- blocked {new Date(b.blockedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</span></span>
            <BlockIpButton ip={b.ip} blocked />
          </div>
        ))}
      </div>
      <div className="bg-charcoal-900 border border-white/10 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-white/40 text-xs border-b border-white/10">
              <th className="p-3">Time (IST)</th><th className="p-3">User</th><th className="p-3">Role</th>
              <th className="p-3">IP</th><th className="p-3">Location</th><th className="p-3">Device</th><th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={7} className="p-6 text-center text-white/40">No logins recorded yet.</td></tr>
            )}
            {rows.map(({ l, m, ip, isNew, failed }) => (
              <tr key={l.id} className="border-b border-white/5 text-white/80">
                <td className="p-3 whitespace-nowrap">{l.createdAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td>
                <td className="p-3"><div>{l.user.name || '-'}</div><div className="text-white/40 text-xs">{l.user.email}</div></td>
                <td className="p-3">{l.user.role.replace('_', ' ')}</td>
                <td className="p-3 font-mono text-xs">{ip}</td>
                <td className="p-3">{m.location || 'Unknown'}</td>
                <td className="p-3 text-xs text-white/50 max-w-[220px] truncate" title={m.userAgent}>{m.userAgent || 'Unknown'}</td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    {failed && <span className="text-xs text-orange-400 border border-orange-500/30 bg-orange-500/10 rounded px-2 py-0.5">Failed</span>}
                    {isNew && <span className="text-xs text-red-400 border border-red-500/30 bg-red-500/10 rounded px-2 py-0.5">New IP</span>}
                    <BlockIpButton ip={ip} blocked={blockedSet.has(ip)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
