'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import {
  LayoutDashboard, Users, Building2, FileText, Calendar,
  MessageSquare, Settings, KeyRound, ShieldAlert, LogOut, TrendingUp, GitBranch, Bell,
} from 'lucide-react'

export function AdminSidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const role = (session?.user as any)?.role as string
  const isAgent = role === 'AGENT'
  const isAdmin = role === 'ADMIN' || role === 'SUPER_ADMIN'

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href)

  const navItems = [
    { href: '/dashboard-3s', label: 'Dashboard', icon: LayoutDashboard, exact: true, show: true },
    { href: '/dashboard-3s/leads', label: 'Leads', icon: Users, show: true },
    { href: '/dashboard-3s/crm', label: 'CRM Pipeline', icon: GitBranch, show: true },
    { href: '/dashboard-3s/properties', label: 'Properties', icon: Building2, show: true },
    { href: '/dashboard-3s/blogs', label: 'Blogs', icon: FileText, show: isAdmin },
    { href: '/dashboard-3s/appointments', label: 'Appointments', icon: Calendar, show: true },
    { href: '/dashboard-3s/inquiries', label: 'Inquiries', icon: MessageSquare, show: true },
    { href: '/dashboard-3s/analytics', label: 'Analytics', icon: TrendingUp, show: isAdmin },
    // Settings hidden from agents
    { href: '/dashboard-3s/settings', label: 'Settings', icon: Settings, show: isAdmin },
    { href: '/dashboard-3s/admin-passwords', label: 'Admin Passwords', icon: KeyRound, show: role === 'SUPER_ADMIN' },
    { href: '/dashboard-3s/login-activity', label: 'Login Activity', icon: ShieldAlert, show: role === 'SUPER_ADMIN' },
  ].filter((item) => item.show)

  return (
    <aside className="w-64 bg-charcoal-950 border-r border-white/10 min-h-screen flex flex-col">
      <div className="p-6 border-b border-white/10">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gold-gradient rounded-sm flex items-center justify-center shadow-gold">
            <span className="text-white font-heading font-bold">3S</span>
          </div>
          <div>
            <p className="text-white font-heading font-bold text-sm leading-none">3S Real Estate</p>
            <p className="text-white/40 text-xs mt-0.5">
              {isAgent ? 'Agent Panel' : 'Admin Panel'}
            </p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon, exact }) => (
          <Link key={href} href={href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              isActive(href, exact)
                ? 'bg-gold-500/15 text-gold-400 border border-gold-500/20'
                : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}>
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-1">
        <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/50 hover:text-white hover:bg-white/5 transition-all">
          <Bell className="w-4 h-4" />
          View Website
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}