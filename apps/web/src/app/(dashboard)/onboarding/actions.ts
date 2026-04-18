'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

type State = { error?: string; success?: boolean } | null

export async function createCommunity(prevState: State, formData: FormData) {
  const supabase = await createClient()
  const admin = createAdminClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const name = (formData.get('name') as string)?.trim()
  const address = (formData.get('address') as string)?.trim()
  const unitCount = parseInt(formData.get('unit_count') as string, 10)
  const role = (formData.get('role') as string) || 'president'

  if (!name) return { error: 'Community name is required.' }
  if (isNaN(unitCount) || unitCount < 1) return { error: 'Unit count must be at least 1.' }

  // Ensure profile exists (trigger may not have fired if email confirm is pending)
  await admin.from('profiles').upsert(
    { id: user.id, full_name: user.user_metadata?.full_name ?? null },
    { onConflict: 'id', ignoreDuplicates: true }
  )

  // Create community
  const { data: community, error: communityError } = await admin
    .from('communities')
    .insert({ name, address: address || null, unit_count: unitCount })
    .select('id')
    .single()

  if (communityError) return { error: communityError.message }

  // Create units
  const units = Array.from({ length: unitCount }, (_, i) => ({
    community_id: community.id,
    unit_number: String(i + 1),
  }))
  const { error: unitsError } = await admin.from('units').insert(units)
  if (unitsError) return { error: unitsError.message }

  // Get first unit for this admin
  const { data: firstUnit } = await admin
    .from('units')
    .select('id')
    .eq('community_id', community.id)
    .eq('unit_number', '1')
    .single()

  // Add creator as board member
  const { error: memberError } = await admin.from('memberships').insert({
    user_id: user.id,
    community_id: community.id,
    unit_id: firstUnit?.id ?? null,
    role: role as 'president' | 'treasurer' | 'secretary' | 'board_member',
    status: 'active',
  })

  if (memberError) return { error: memberError.message }

  return { success: true }
}
