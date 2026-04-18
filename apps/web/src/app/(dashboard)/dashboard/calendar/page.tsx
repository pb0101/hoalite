import { redirect } from 'next/navigation'
import { Calendar, Plus } from 'lucide-react'
import { getActiveMembership } from '@/lib/membership'
import { createClient } from '@/lib/supabase/server'
import { CreateEventButton } from './create-event-button'
import { EventCard } from './event-card'

export default async function CalendarPage() {
  const membership = await getActiveMembership()
  if (!membership) redirect('/dashboard')

  const { communityId, role } = membership
  const isBoard = ['president', 'treasurer', 'secretary', 'board_member'].includes(role)

  const supabase = await createClient()
  const { data: events } = await supabase
    .from('events')
    .select('id, title, description, location, starts_at, ends_at, created_by, profiles(full_name)')
    .eq('community_id', communityId)
    .order('starts_at', { ascending: true })

  const eventList = events ?? []

  // Separate upcoming and past events
  const now = new Date()
  const upcoming = eventList.filter((e) => new Date(e.starts_at) >= now)
  const past = eventList.filter((e) => new Date(e.starts_at) < now)

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          <p className="text-gray-500 mt-1 text-sm">Community events and meetings</p>
        </div>
        {isBoard && <CreateEventButton communityId={communityId} />}
      </div>

      {eventList.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 flex flex-col items-center justify-center py-16 text-center">
          <Calendar className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-sm font-medium text-gray-500">No events yet</p>
          <p className="text-xs text-gray-400 mt-1">
            {isBoard ? 'Create an event to get started' : 'Board members will add events here'}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {upcoming.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming</h2>
              <div className="space-y-3">
                {upcoming.map((event) => (
                  <EventCard key={event.id} event={event} isBoard={isBoard} communityId={communityId} />
                ))}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Past</h2>
              <div className="space-y-3 opacity-75">
                {past.map((event) => (
                  <EventCard key={event.id} event={event} isBoard={isBoard} communityId={communityId} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
