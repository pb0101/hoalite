'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  CreditCard,
  Megaphone,
  FolderOpen,
  Users,
  Settings,
  LogOut,
  Wrench,
  ShieldAlert,
  UserCircle,
  Calendar,
  BarChart3,
  LineChart,
  Clock,
  MapPin,
  Phone,
} from 'lucide-react'
import { logout } from '@/app/(auth)/actions'
import { cn } from '@/lib/utils'
import { CommunitySwitcher } from './community-switcher'

type Community = { id: string; name: string }

const nav = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/dues', label: 'Dues & Payments', icon: CreditCard },
  { href: '/dashboard/announcements', label: 'Announcements', icon: Megaphone },
  { href: '/dashboard/documents', label: 'Documents', icon: FolderOpen },
  { href: '/dashboard/calendar', label: 'Calendar', icon: Calendar },
  { href: '/dashboard/polls', label: 'Polls', icon: BarChart3 },
  { href: '/dashboard/residents', label: 'Residents', icon: Users },
  { href: '/dashboard/amenities', label: 'Common Areas', icon: MapPin },
  { href: '/dashboard/maintenance', label: 'Maintenance', icon: Wrench },
  { href: '/dashboard/violations', label: 'Violations', icon: ShieldAlert },
  { href: '/dashboard/reports', label: 'Reports', icon: LineChart },
  { href: '/dashboard/audit-log', label: 'Activity', icon: Clock },
  { href: '/dashboard/emergency-contacts', label: 'Contacts', icon: Phone },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

export function Sidebar({
  currentCommunity,
  allCommunities,
}: {
  currentCommunity: Community | null
  allCommunities: Community[]
}) {
  const pathname = usePathname()

  return (
    <aside className="flex flex-col w-60 min-h-screen bg-gray-900 text-white">
      {currentCommunity ? (
        <CommunitySwitcher current={currentCommunity} all={allCommunities} />
      ) : (
        <div className="px-6 py-5 border-b border-gray-700">
          <span className="text-xl font-bold tracking-tight">HOA Lite</span>
        </div>
      )}

      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                active
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 py-2 border-t border-gray-700 space-y-1">
        <Link
          href="/dashboard/profile"
          className={cn(
            'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
            pathname === '/dashboard/profile'
              ? 'bg-indigo-600 text-white'
              : 'text-gray-400 hover:text-white hover:bg-gray-800'
          )}
        >
          <UserCircle className="w-4 h-4 shrink-0" />
          My Profile
        </Link>
        <form action={logout}>
          <button
            type="submit"
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  )
}
