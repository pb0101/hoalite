'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function updateCommunitySettings(prevState: unknown, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const name = (formData.get('name') as string)?.trim()
  const address = (formData.get('address') as string)?.trim()
  const monthlyDues = formData.get('monthly_dues') as string
  const lateFeeAmount = formData.get('late_fee_amount') as string
  const lateFeeAfterDays = formData.get('late_fee_after_days') as string

  if (!name) return { error: 'Community name is required.' }

  // Verify caller is a board member
  const { data: memberships } = await supabase
    .from('memberships')
    .select('role')
    .eq('user_id', user.id)
    .eq('community_id', communityId)
    .eq('status', 'active')
    .limit(1)

  const callerRole = memberships?.[0]?.role
  const boardRoles = ['president', 'treasurer', 'secretary', 'board_member']
  if (!callerRole || !boardRoles.includes(callerRole)) {
    return { error: 'Only board members can update settings.' }
  }

  const settings = {
    monthly_dues: monthlyDues ? parseFloat(monthlyDues) : null,
    late_fee_amount: lateFeeAmount ? parseFloat(lateFeeAmount) : null,
    late_fee_after_days: lateFeeAfterDays ? parseInt(lateFeeAfterDays, 10) : null,
  }

  const { error } = await supabase
    .from('communities')
    .update({ name, address: address || null, settings })
    .eq('id', communityId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/settings')
  revalidatePath('/dashboard')
  return { success: true }
}
