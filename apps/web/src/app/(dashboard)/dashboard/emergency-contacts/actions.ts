'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function addContact(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const name = (formData.get('name') as string)?.trim()
  const title = (formData.get('title') as string)?.trim() || null
  const phone = (formData.get('phone') as string)?.trim()
  const email = (formData.get('email') as string)?.trim() || null
  const notes = (formData.get('notes') as string)?.trim() || null

  // Verify board role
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
    return { error: 'Only board members can add contacts.' }
  }

  if (!communityId || !name || !phone) {
    return { error: 'Name and phone number are required.' }
  }

  const { error } = await supabase.from('emergency_contacts').insert({
    community_id: communityId,
    name,
    title,
    phone,
    email,
    notes,
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/emergency-contacts')
  return { success: true }
}

export async function deleteContact(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const contactId = formData.get('contact_id') as string
  const communityId = formData.get('community_id') as string

  // Verify board role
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
    return { error: 'Only board members can delete contacts.' }
  }

  const { error } = await supabase
    .from('emergency_contacts')
    .delete()
    .eq('id', contactId)
    .eq('community_id', communityId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/emergency-contacts')
  return { success: true }
}
