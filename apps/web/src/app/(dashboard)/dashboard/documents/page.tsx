import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DocumentList } from './document-list'
import { UploadDocumentButton } from './upload-document-button'

const FOLDERS = ['CC&Rs', 'Bylaws', 'Meeting Minutes', 'Financial Reports', 'Insurance', 'General']

export default async function DocumentsPage() {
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

  const { data: documents } = await supabase
    .from('documents')
    .select('id, folder, filename, file_size, mime_type, storage_path, created_at, profiles(full_name)')
    .eq('community_id', communityId)
    .order('created_at', { ascending: false })

  const docs = documents ?? []

  const byFolder: Record<string, typeof docs> = {}
  for (const folder of FOLDERS) {
    byFolder[folder] = docs.filter((d) => d.folder === folder)
  }
  const otherFolders = [...new Set(docs.map((d) => d.folder).filter((f) => !FOLDERS.includes(f)))]
  for (const folder of otherFolders) {
    byFolder[folder] = docs.filter((d) => d.folder === folder)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
          <p className="text-gray-500 mt-1 text-sm">Community files and records</p>
        </div>
        {isBoard && <UploadDocumentButton communityId={communityId} folders={FOLDERS} />}
      </div>

      <div className="space-y-6">
        {[...FOLDERS, ...otherFolders].map((folder) => {
          const folderDocs = byFolder[folder] ?? []
          if (folderDocs.length === 0 && !isBoard) return null
          return (
            <div key={folder} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-700">{folder}</h2>
                <span className="text-xs text-gray-400">{folderDocs.length} file{folderDocs.length !== 1 ? 's' : ''}</span>
              </div>
              {folderDocs.length === 0 ? (
                <p className="px-6 py-4 text-sm text-gray-400">No files in this folder.</p>
              ) : (
                <DocumentList
                  documents={folderDocs.map((d) => ({
                    id: d.id,
                    filename: d.filename,
                    file_size: d.file_size,
                    mime_type: d.mime_type,
                    storage_path: d.storage_path,
                    created_at: d.created_at,
                    uploaded_by: (d.profiles as { full_name: string | null } | null)?.full_name ?? null,
                  }))}
                  isBoard={isBoard}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
