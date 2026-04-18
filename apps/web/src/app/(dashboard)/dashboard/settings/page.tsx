import { redirect } from 'next/navigation'
import { SettingsForm } from './settings-form'
import { getActiveMembership } from '@/lib/membership'
import { createClient } from '@/lib/supabase/server'

export default async function SettingsPage() {
  const membership = await getActiveMembership()
  if (!membership) redirect('/dashboard')

  const { communityId, role } = membership
  const isBoard = ['president', 'treasurer', 'secretary', 'board_member'].includes(role)

  const supabase = await createClient()
  const { data: communityRow } = await supabase
    .from('communities')
    .select('id, name, address, unit_count, settings')
    .eq('id', communityId)
    .limit(1)
    .then(({ data }) => ({ data: data?.[0] ?? null }))

  if (!communityRow) redirect('/dashboard')

  const community = communityRow as {
    id: string
    name: string
    address: string | null
    unit_count: number
    settings: { monthly_dues?: number; late_fee_amount?: number; late_fee_after_days?: number } | null
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1 text-sm">Manage your community details and dues configuration.</p>
      </div>

      <SettingsForm community={community} isBoard={isBoard} />
    </div>
  )
}
