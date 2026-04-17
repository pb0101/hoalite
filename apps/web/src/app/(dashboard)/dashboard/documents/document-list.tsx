'use client'

import { Download, Trash2, FileText } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { deleteDocument } from './actions'
import { formatDate } from '@/lib/utils'

type Doc = {
  id: string
  filename: string
  file_size: number | null
  mime_type: string | null
  storage_path: string
  created_at: string
  uploaded_by: string | null
}

function formatBytes(bytes: number | null): string {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function DocumentList({ documents, isBoard }: { documents: Doc[]; isBoard: boolean }) {
  async function handleDownload(storagePath: string, filename: string) {
    const supabase = createClient()
    const { data } = await supabase.storage.from('documents').createSignedUrl(storagePath, 60)
    if (data?.signedUrl) {
      const a = document.createElement('a')
      a.href = data.signedUrl
      a.download = filename
      a.click()
    }
  }

  async function handleDelete(id: string, storagePath: string) {
    if (!confirm('Delete this document? This cannot be undone.')) return
    await deleteDocument(id, storagePath)
  }

  return (
    <ul className="divide-y divide-gray-100">
      {documents.map((doc) => (
        <li key={doc.id} className="px-6 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors group">
          <FileText className="w-4 h-4 text-gray-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{doc.filename}</p>
            <p className="text-xs text-gray-400">
              {formatBytes(doc.file_size)}{doc.file_size ? ' · ' : ''}
              {doc.uploaded_by ?? 'Board'} · {formatDate(doc.created_at)}
            </p>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => handleDownload(doc.storage_path, doc.filename)}
              className="p-1.5 text-gray-500 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
              title="Download"
            >
              <Download className="w-4 h-4" />
            </button>
            {isBoard && (
              <button
                onClick={() => handleDelete(doc.id, doc.storage_path)}
                className="p-1.5 text-gray-500 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
