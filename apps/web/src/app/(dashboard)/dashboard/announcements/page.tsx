import { redirect } from 'next/navigation'
import { CreateAnnouncementForm } from './create-announcement-form'
import { AnnouncementComments } from './announcement-comments'
import { AlertTriangle } from 'lucide-react'
import { getActiveMembership } from '@/lib/membership'
import { createClient } from '@/lib/supabase/server'

export default async function AnnouncementsPage() {
  const membership = await getActiveMembership()
  if (!membership) redirect('/dashboard')

  const { communityId, role } = membership
  const isBoard = ['president', 'treasurer', 'secretary', 'board_member'].includes(role)

  const supabase = await createClient()
  const announcementsQuery = supabase
    .from('announcements')
    .select('id, title, body, priority, target, published_at, profiles(full_name), announcement_comments(id, body, created_at, profiles(full_name))')
    .eq('community_id', communityId)
    .order('published_at', { ascending: false })

  const { data: announcements } = isBoard
    ? await announcementsQuery
    : await announcementsQuery.eq('target', 'all')

  const items = announcements ?? []
  const now = new Date()
  const published = items.filter((a) => new Date(a.published_at) <= now)
  const scheduled = items.filter((a) => new Date(a.published_at) > now)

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
        <div className="space-y-6">
          {/* Scheduled announcements */}
          {isBoard && scheduled.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-700 mb-3">Scheduled ({scheduled.length})</h2>
              <div className="space-y-3">
                {scheduled.map((a) => {
                  const author = a.profiles as { full_name: string | null } | null
                  return (
                    <article
                      key={a.id}
                      className={`bg-white rounded-xl border border-amber-200 bg-amber-50 p-5`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{a.title}</h3>
                          </div>
                          <p className="text-xs text-amber-700 mb-2">
                            Scheduled for {new Date(a.published_at).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                            })}
                          </p>
                          <p className="text-sm text-gray-600 line-clamp-2">{a.body}</p>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          )}

          {/* Published announcements */}
          {published.length > 0 && (
            <div>
              {isBoard && scheduled.length > 0 && (
                <h2 className="text-sm font-semibold text-gray-700 mb-3">Published ({published.length})</h2>
              )}
              <div className="space-y-4">
                {published.map((a) => {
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
                    <AnnouncementComments
                      announcementId={a.id}
                      communityId={communityId}
                      comments={(a.announcement_comments as any) || []}
                    />
                  </div>
                </div>
              </article>
            )
          })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
