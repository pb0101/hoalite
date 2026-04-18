import { cookies } from 'next/headers'
import { createClient } from './supabase/server'

export const SELECTED_COMMUNITY_COOKIE = 'selected_community_id'

export type ActiveMembership = {
  communityId: string
  role: string
  unitId: string | null
  community: { id: string; name: string; unit_count: number; settings: Record<string, unknown> | null }
}

export async function getActiveMembership(): Promise<ActiveMembership | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const cookieStore = await cookies()
  const preferredId = cookieStore.get(SELECTED_COMMUNITY_COOKIE)?.value ?? null

  const { data: memberships } = await supabase
    .from('memberships')
    .select('community_id, role, unit_id, communities(id, name, unit_count, settings)')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .order('joined_at', { ascending: false })

  if (!memberships || memberships.length === 0) return null

  const chosen = preferredId
    ? (memberships.find((m) => m.community_id === preferredId) ?? memberships[0])
    : memberships[0]

  const community = chosen.communities as { id: string; name: string; unit_count: number; settings: Record<string, unknown> | null } | null
  if (!community) return null

  return {
    communityId: chosen.community_id,
    role: chosen.role,
    unitId: (chosen as { unit_id?: string | null }).unit_id ?? null,
    community,
  }
}

export async function getAllMemberships() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await supabase
    .from('memberships')
    .select('community_id, role, communities(id, name)')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .order('joined_at', { ascending: false })

  return (data ?? []).map((m) => ({
    communityId: m.community_id,
    role: m.role,
    community: m.communities as { id: string; name: string } | null,
  }))
}
