import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { getDisabledUserIds } from '@/lib/ip-block'
import { AdminPasswords } from '@/components/admin/admin-passwords'
import { MyPasswordForm } from '@/components/admin/my-password-form'

export const metadata: Metadata = { title: 'Admin Passwords | 3S Admin' }
export const dynamic = 'force-dynamic'

export default async function AdminPasswordsPage() {
  const session = await auth()
  if (!session || session.user.role !== 'SUPER_ADMIN') redirect('/dashboard-3s')

  const users = await prisma.user.findMany({
    where: { role: { in: ['ADMIN', 'AGENT'] } },
    select: { id: true, name: true, email: true, role: true },
    orderBy: [{ role: 'asc' }, { email: 'asc' }],
  })

  const disabledIds = new Set(await getDisabledUserIds())
  const usersWithStatus = users.map((u) => ({ ...u, disabled: disabledIds.has(u.id) }))

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-heading font-bold text-white">Admin Passwords</h1>
        <p className="text-white/40 text-sm mt-1">Change your own password and reset passwords for admin and agent accounts</p>
      </div>
      <MyPasswordForm />
      <AdminPasswords users={usersWithStatus} />
    </div>
  )
}
