import { redirect } from 'next/navigation'
import { Calendar, Clock, MapPin } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { getActiveMembership } from '@/lib/membership'
import { createClient } from '@/lib/supabase/server'
import { CreateAmenityButton } from './create-amenity-button'
import { BookAmenityButton } from './book-amenity-button'

export default async function AmenitiesPage() {
  const membership = await getActiveMembership()
  if (!membership) redirect('/dashboard')

  const { communityId, role, unitId } = membership
  const isBoard = ['president', 'treasurer', 'secretary', 'board_member'].includes(role)

  const supabase = await createClient()

  // Fetch amenities
  const { data: amenities } = await supabase
    .from('amenities')
    .select('id, name, description, location, max_booking_days, created_at')
    .eq('community_id', communityId)
    .order('created_at', { ascending: true })

  // Fetch bookings
  const { data: bookings } = await supabase
    .from('amenity_bookings')
    .select('id, amenity_id, start_time, end_time, unit_id, units(unit_number), profiles(full_name)')
    .eq('community_id', communityId)
    .gte('end_time', new Date().toISOString())
    .order('start_time', { ascending: true })

  const amenityList = amenities ?? []
  const bookingList = bookings ?? []

  const bookingsByAmenity: Record<string, typeof bookingList> = {}
  amenityList.forEach((a) => {
    bookingsByAmenity[a.id] = bookingList.filter((b) => b.amenity_id === a.id)
  })

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Common Areas</h1>
          <p className="text-gray-500 mt-1 text-sm">Book community spaces and amenities</p>
        </div>
        {isBoard && <CreateAmenityButton communityId={communityId} />}
      </div>

      {amenityList.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 flex flex-col items-center justify-center py-16 text-center">
          <MapPin className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-sm font-medium text-gray-500">No amenities yet</p>
          {isBoard && <p className="text-xs text-gray-400 mt-1">Create one using the button above</p>}
        </div>
      ) : (
        <div className="space-y-6">
          {amenityList.map((amenity) => {
            const amenityBookings = bookingsByAmenity[amenity.id] || []
            const nextAvailable = amenityBookings.length === 0 ? 'Available now' : `Next available: ${formatDate(amenityBookings[amenityBookings.length - 1].end_time)}`

            return (
              <div key={amenity.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">{amenity.name}</h2>
                      {amenity.description && (
                        <p className="text-sm text-gray-600 mt-1">{amenity.description}</p>
                      )}
                      {amenity.location && (
                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {amenity.location}
                        </p>
                      )}
                    </div>
                    <BookAmenityButton
                      amenityId={amenity.id}
                      communityId={communityId}
                      unitId={unitId}
                      maxBookingDays={amenity.max_booking_days}
                    />
                  </div>

                  <div className="text-xs text-gray-500 mb-4">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {nextAvailable}
                    </span>
                  </div>

                  {amenityBookings.length > 0 && (
                    <div className="border-t border-gray-100 pt-4">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">Upcoming bookings</h3>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {amenityBookings.slice(0, 5).map((booking) => {
                          const unit = booking.units as { unit_number: string } | null
                          const profile = booking.profiles as { full_name: string | null } | null

                          return (
                            <div
                              key={booking.id}
                              className="bg-gray-50 rounded p-2 text-xs border border-gray-100"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium text-gray-900">
                                  Unit #{unit?.unit_number || 'N/A'} ({profile?.full_name || 'N/A'})
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-gray-600">
                                <Clock className="w-3 h-3" />
                                {formatDate(booking.start_time)} - {new Date(booking.end_time).toLocaleTimeString('en-US', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </div>
                            </div>
                          )
                        })}
                        {amenityBookings.length > 5 && (
                          <p className="text-xs text-gray-500 pt-1">
                            +{amenityBookings.length - 5} more booking{amenityBookings.length - 5 !== 1 ? 's' : ''}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
