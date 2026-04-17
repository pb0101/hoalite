import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { InviteResidentButton } from './invite-resident-button'
import { Shield, User } from 'lucide-react'

const ROLE_LABELS: Record<string, string> = {
  president: 'President',
  treasurer: 'Treasurer',
  secretary: 'Secretary',
  board_member: 'Board Member',
  resident: 'Resident',
}

const ROLE_COLORS: Record<string, string> = {
  president: 'bg-purple-50 text-purple-700 border-purple-200',
  treasurer: 'bg-blue-50 text-blue-700 border-blue-200',
  secretary: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  board_member: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  resident: 'bg-gray-50 text-gray-600 border-gray-200',
}

export default async function ResidentsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membership } = await supabase
    .from('memberships')
    .select('community_id, role')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .single()

  if (!membership) redirect('/dashboard')

  const { communityId, role } = { communityId: membership.community_id, role: membership.role }
  const isBoard = ['president', 'treasurer', 'secretary', 'board_member'].includes(role)

  const { data: members } = await supabase
    .from('memberships')
    .select('id, role, status, joined_at, profiles(id, full_name, phone), units(unit_number)')
    .eq('community_id', communityId)
    .order('joined_at', { ascending: true })

  const rows = members ?? []

  const boardMembers = rows.filter((m) => m.role !== 'resident')
  const residents = rows.filter((m) => m.role === 'resident')

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Residents</h1>
          <p className="text-gray-500 mt-1 text-sm">{rows.length} member{rows.length !== 1 ? 's' : ''}</p>
        </div>
        {isBoard && <InviteResidentButton communityId={communityId} />}
      </div>

      {/* Board section */}
      {boardMembers.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
            <Shield className="w-3.5 h-3.5" />
            Board Members
          </h2>
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {boardMembers.map((m) => {
              const profile = m.profiles as { id: string; full_name: string | null; phone: string | null } | null
              const unit = m.units as { unit_number: string } | null
              return (
                <div key={m.id} className="px-5 py-4 flex items-center gap-4">
                  <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-sm shrink-0">
                    {profile?.full_name?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{profile?.full_name ?? 'Unknown'}</p>
                    {unit && <p className="text-xs text-gray-500">Unit #{unit.unit_number}</p>}
                  </div>
                  <span className={`shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full border ${ROLE_COLORS[m.role] ?? ROLE_COLORS.resident}`}>
                    {ROLE_LABELS[m.role] ?? m.role}
                  </span>
                  {m.status === 'pending' && (
                    <span className="shrink-0 text-xs text-yellow-600 bg-yellow-50 border border-yellow-200 px-2 py-0.5 rounded-full">
                      Pending
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Residents section */}
      <div>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
          <User className="w-3.5 h-3.5" />
          Homeowners &amp; Residents
        </h2>
        {residents.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">No residents added yet.</p>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {residents.map((m) => {
              const profile = m.profiles as { id: string; full_name: string | null; phone: string | null } | null
              const unit = m.units as { unit_number: string } | null
              return (
                <div key={m.id} className="px-5 py-4 flex items-center gap-4">
                  <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-semibold text-sm shrink-0">
                    {profile?.full_name?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{profile?.full_name ?? 'Unknown'}</p>
                    {unit && <p className="text-xs text-gray-500">Unit #{unit.unit_number}</p>}
                    {isBoard && profile?.phone && (
                      <p className="text-xs text-gray-400">{profile.phone}</p>
                    )}
                  </div>
                  {m.status === 'pending' && (
                    <span className="shrink-0 text-xs text-yellow-600 bg-yellow-50 border border-yellow-200 px-2 py-0.5 rounded-full">
                      Pending invite
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
