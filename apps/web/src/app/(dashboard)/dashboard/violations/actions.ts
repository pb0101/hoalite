'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { ViolationStatus } from '@hoalite/supabase/types'

const BOARD_ROLES = ['president', 'treasurer', 'secretary', 'board_member']

async function verifyBoard(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, communityId: string) {
  const { data } = await supabase
    .from('memberships')
    .select('role')
    .eq('user_id', userId)
    .eq('community_id', communityId)
    .eq('status', 'active')
    .limit(1)
  const role = data?.[0]?.role
  return role && BOARD_ROLES.includes(role)
}

export async function createViolation(prevState: unknown, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const unitId = formData.get('unit_id') as string
  const type = formData.get('type') as string
  const description = (formData.get('description') as string)?.trim()
  const fineAmount = parseFloat(formData.get('fine_amount') as string) || 0

  if (!communityId || !unitId || !type || !description) {
    return { error: 'Unit, type, and description are required.' }
  }

  if (!await verifyBoard(supabase, user.id, communityId)) {
    return { error: 'Only board members can create violations.' }
  }

  const { error } = await supabase.from('violations').insert({
    community_id: communityId,
    unit_id: unitId,
    reported_by: user.id,
    type,
    description,
    fine_amount: fineAmount,
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/violations')
  return { success: true }
}

export async function updateViolationStatus(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const violationId = formData.get('violation_id') as string
  const status = formData.get('status') as ViolationStatus
  const communityId = formData.get('community_id') as string

  if (!await verifyBoard(supabase, user.id, communityId)) {
    return { error: 'Only board members can update violations.' }
  }

  const { error } = await supabase
    .from('violations')
    .update({ status })
    .eq('id', violationId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/violations')
  return { success: true }
}
