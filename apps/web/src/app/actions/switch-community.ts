'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { SELECTED_COMMUNITY_COOKIE } from '@/lib/membership'

export async function switchCommunity(formData: FormData) {
  const communityId = formData.get('community_id') as string
  if (!communityId) return

  const cookieStore = await cookies()
  cookieStore.set(SELECTED_COMMUNITY_COOKIE, communityId, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
  })

  redirect('/dashboard')
}
