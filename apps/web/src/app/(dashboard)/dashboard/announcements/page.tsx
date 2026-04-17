import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CreateAnnouncementForm } from './create-announcement-form'
import { AlertTriangle } from 'lucide-react'

export default async function AnnouncementsPage() {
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

  const { data: announcements } = await supabase
    .from('announcements')
    .select('id, title, body, priority, target, published_at, profiles(full_name)')
    .eq('community_id', communityId)
    .order('published_at', { ascending: false })

  const items = announcements ?? []

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
        <p className="text-gray-500 mt-1 text-sm">Community updates and notices</p>
      </div>

      {isBoard && (
        <div className="mb-8">
          <CreateAnnouncementForm communityId={communityId} />
        </div>
      )}

      {items.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-12">No announcements yet.</p>
      ) : (
        <div className="space-y-4">
          {items.map((a) => {
            const author = a.profiles as { full_name: string | null } | null
            return (
              <article
                key={a.id}
                className={`bg-white rounded-xl border p-5 ${
                  a.priority === 'urgent' ? 'border-red-300 bg-red-50' : 'border-gray-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  {a.priority === 'urgent' && (
                    <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{a.title}</h3>
                      {a.priority === 'urgent' && (
                        <span className="shrink-0 text-xs font-medium bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                          Urgent
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-line">{a.body}</p>
                    <p className="text-xs text-gray-400 mt-3">
                      {author?.full_name ?? 'Board'} ·{' '}
                      {new Date(a.published_at).toLocaleDateString('en-US', {
                        month: 'long', day: 'numeric', year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
