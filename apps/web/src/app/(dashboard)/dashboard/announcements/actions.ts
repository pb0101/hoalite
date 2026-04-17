'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createAnnouncement(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const title = formData.get('title') as string
  const body = formData.get('body') as string
  const priority = (formData.get('priority') as string) || 'normal'
  const target = (formData.get('target') as string) || 'all'

  if (!communityId || !title?.trim() || !body?.trim()) {
    return { error: 'Title and body are required.' }
  }

  const { error } = await supabase.from('announcements').insert({
    community_id: communityId,
    author_id: user.id,
    title: title.trim(),
    body: body.trim(),
    priority: priority as 'normal' | 'urgent',
    target: target as 'all' | 'board' | 'custom',
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/announcements')
  revalidatePath('/dashboard')
  return { success: true }
}
