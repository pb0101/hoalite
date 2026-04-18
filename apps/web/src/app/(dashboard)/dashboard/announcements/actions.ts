'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { sendAnnouncementEmail } from '@/lib/email'

export async function createAnnouncement(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const title = formData.get('title') as string
  const body = formData.get('body') as string
  const priority = (formData.get('priority') as string) || 'normal'
  const target = (formData.get('target') as string) || 'all'
  const scheduledFor = (formData.get('scheduled_for') as string) || null

  if (!communityId || !title?.trim() || !body?.trim()) {
    return { error: 'Title and body are required.' }
  }

  // If scheduled for future, don't send emails yet
  const isScheduled = scheduledFor && new Date(scheduledFor) > new Date()

  // Create announcement
  const { error } = await supabase.from('announcements').insert({
    community_id: communityId,
    author_id: user.id,
    title: title.trim(),
    body: body.trim(),
    priority: priority as 'normal' | 'urgent',
    target: target as 'all' | 'board' | 'custom',
    published_at: isScheduled ? scheduledFor : new Date().toISOString(),
  })

  if (error) return { error: error.message }

  // Send emails now if not scheduled (don't fail if emails fail)
  if (!isScheduled) {
    try {
      await sendAnnouncementEmails(communityId, title.trim(), body.trim(), priority as 'normal' | 'urgent', target as 'all' | 'board' | 'custom')
    } catch (emailError) {
      console.error('Failed to send announcement emails:', emailError)
    }
  }

  revalidatePath('/dashboard/announcements')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function postComment(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const announcementId = formData.get('announcement_id') as string
  const communityId = formData.get('community_id') as string
  const body = (formData.get('body') as string)?.trim()

  if (!announcementId || !communityId || !body) {
    return { error: 'Missing required fields' }
  }

  const { error } = await supabase.from('announcement_comments').insert({
    announcement_id: announcementId,
    community_id: communityId,
    user_id: user.id,
    body,
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/announcements')
  return { success: true }
}

async function sendAnnouncementEmails(communityId: string, title: string, body: string, priority: 'normal' | 'urgent', target: 'all' | 'board' | 'custom') {
  const supabase = await createClient()

  // Get community name
  const { data: communityData } = await supabase
    .from('communities')
    .select('name')
    .eq('id', communityId)
    .limit(1)
    .then(({ data }) => ({ data: data?.[0] ?? null }))

  const communityName = communityData?.name || 'Your Community'

  // Fetch email addresses based on target
  let emailsQuery = supabase
    .from('memberships')
    .select('profiles(full_name, email)')
    .eq('community_id', communityId)
    .eq('status', 'active')

  if (target === 'board') {
    emailsQuery = emailsQuery.in('role', ['president', 'treasurer', 'secretary', 'board_member'])
  }

  const { data: memberships } = await emailsQuery

  if (!memberships || memberships.length === 0) {
    console.log('No recipients for announcement email')
    return
  }

  // Send emails to all recipients
  const emailPromises = memberships
    .map((m) => (m.profiles as any)?.email)
    .filter(Boolean)
    .map((email) => sendAnnouncementEmail({
      to: email,
      communityName,
      title,
      content: body,
      priority,
    }))

  await Promise.allSettled(emailPromises)
}
