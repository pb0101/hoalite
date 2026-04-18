'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function updateProfile(prevState: unknown, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const fullName = (formData.get('full_name') as string)?.trim()
  const phone = (formData.get('phone') as string)?.trim()
  const emailNotifications = formData.get('email_notifications') === 'on'
  const smsNotifications = formData.get('sms_notifications') === 'on'
  const notificationDigest = (formData.get('notification_digest') as string) || 'instant'

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: fullName || null,
      phone: phone || null,
      notification_prefs: {
        email: emailNotifications,
        sms: smsNotifications,
        digest: notificationDigest,
      },
    })
    .eq('id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/profile')
  return { success: true }
}
