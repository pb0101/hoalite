import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getAllMemberships, getActiveMembership } from '@/lib/membership'
import { Sidebar } from '@/components/sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [active, all] = await Promise.all([getActiveMembership(), getAllMemberships()])

  const currentCommunity = active?.community
    ? { id: active.community.id, name: active.community.name }
    : null

  const allCommunities = all
    .map((m) => m.community)
    .filter((c): c is { id: string; name: string } => c !== null)

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar currentCommunity={currentCommunity} allCommunities={allCommunities} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
