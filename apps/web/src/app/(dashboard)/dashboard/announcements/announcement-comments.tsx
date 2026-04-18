'use client'

import { useState } from 'react'
import { postComment } from './actions'
import { MessageCircle, Send } from 'lucide-react'

type Comment = {
  id: string
  body: string
  created_at: string
  profiles: { full_name: string | null } | null
}

export function AnnouncementComments({
  announcementId,
  communityId,
  comments,
}: {
  announcementId: string
  communityId: string
  comments: Comment[]
}) {
  const [showComments, setShowComments] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [commentList, setCommentList] = useState(comments)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || loading) return

    setLoading(true)
    const formData = new FormData()
    formData.append('announcement_id', announcementId)
    formData.append('community_id', communityId)
    formData.append('body', newComment.trim())

    try {
      const result = await postComment(formData)
      if (result?.success) {
        setNewComment('')
        // In real scenario, would fetch updated comments
        setCommentList([
          ...commentList,
          {
            id: Math.random().toString(),
            body: newComment,
            created_at: new Date().toISOString(),
            profiles: { full_name: 'You' },
          },
        ])
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-4 border-t border-gray-200 pt-4">
      <button
        onClick={() => setShowComments(!showComments)}
        className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
      >
        <MessageCircle className="w-4 h-4" />
        {commentList.length} comment{commentList.length !== 1 ? 's' : ''}
      </button>

      {showComments && (
        <div className="mt-4 space-y-4">
          {/* Existing comments */}
          {commentList.length > 0 && (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {commentList.map((comment) => (
                <div
                  key={comment.id}
                  className="bg-gray-50 rounded-lg p-3 text-sm border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-gray-900">
                      {(comment.profiles as any)?.full_name || 'Anonymous'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(comment.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <p className="text-gray-700">{comment.body}</p>
                </div>
              ))}
            </div>
          )}

          {/* Comment form */}
          <form onSubmit={handleSubmit} className="flex gap-2">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment…"
              rows={2}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
            <button
              type="submit"
              disabled={!newComment.trim() || loading}
              className="px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center gap-1"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
