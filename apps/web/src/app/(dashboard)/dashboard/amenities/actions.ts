'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createAmenity(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const name = (formData.get('name') as string)?.trim()
  const description = (formData.get('description') as string)?.trim() || null
  const location = (formData.get('location') as string)?.trim() || null
  const maxBookingDays = parseInt(formData.get('max_booking_days') as string) || 3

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
    return { error: 'Only board members can create amenities.' }
  }

  if (!communityId || !name) {
    return { error: 'Amenity name is required.' }
  }

  const { error } = await supabase.from('amenities').insert({
    community_id: communityId,
    name,
    description,
    location,
    max_booking_days: maxBookingDays,
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/amenities')
  return { success: true }
}

export async function bookAmenity(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const amenityId = formData.get('amenity_id') as string
  const communityId = formData.get('community_id') as string
  const unitId = formData.get('unit_id') as string
  const startTime = formData.get('start_time') as string
  const endTime = formData.get('end_time') as string
  const notes = (formData.get('notes') as string)?.trim() || null

  if (!amenityId || !startTime || !endTime) {
    return { error: 'Start and end times are required.' }
  }

  const start = new Date(startTime)
  const end = new Date(endTime)

  if (start >= end) {
    return { error: 'End time must be after start time.' }
  }

  // Check for conflicts
  const { data: conflicts } = await supabase
    .from('amenity_bookings')
    .select('id')
    .eq('amenity_id', amenityId)
    .lt('end_time', endTime)
    .gt('start_time', startTime)
    .limit(1)

  if (conflicts && conflicts.length > 0) {
    return { error: 'This time slot is already booked.' }
  }

  const { error } = await supabase.from('amenity_bookings').insert({
    amenity_id: amenityId,
    community_id: communityId,
    unit_id: unitId,
    user_id: user.id,
    start_time: startTime,
    end_time: endTime,
    notes,
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/amenities')
  return { success: true }
}
