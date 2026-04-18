import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ProfileForm } from './profile-form'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, phone, notification_prefs')
    .eq('id', user.id)
    .limit(1)
    .then(({ data }) => ({ data: data?.[0] ?? null }))

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-500 mt-1 text-sm">Update your name and contact info.</p>
      </div>

      <ProfileForm
        fullName={profile?.full_name ?? null}
        phone={profile?.phone ?? null}
        email={user.email ?? ''}
        notificationPrefs={profile?.notification_prefs as any}
      />
    </div>
  )
}
