'use client'

import { useState, useMemo } from 'react'
import { Search, X } from 'lucide-react'

type Doc = {
  id: string
  filename: string
  folder: string
  file_size: number
  mime_type: string
  storage_path: string
  created_at: string
  profiles: { full_name: string | null } | null
}

export function DocumentSearch({
  documents,
  folders,
  children,
}: {
  documents: Doc[]
  folders: string[]
  children: (filtered: Doc[]) => React.ReactNode
}) {
  const [query, setQuery] = useState('')
  const [selectedFolder, setSelectedFolder] = useState<string>('')

  const filtered = useMemo(() => {
    return documents.filter((doc) => {
      const matchesQuery = doc.filename.toLowerCase().includes(query.toLowerCase())
      const matchesFolder = !selectedFolder || doc.folder === selectedFolder
      return matchesQuery && matchesFolder
    })
  }, [documents, query, selectedFolder])

  const folderCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    documents.forEach((doc) => {
      counts[doc.folder] = (counts[doc.folder] || 0) + 1
    })
    return counts
  }, [documents])

  return (
    <div className="space-y-6">
      {/* Search and filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search documents by filename…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Folder tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedFolder('')}
            className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              !selectedFolder
                ? 'bg-indigo-100 text-indigo-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All ({documents.length})
          </button>
          {folders.map((folder) => (
            <button
              key={folder}
              onClick={() => setSelectedFolder(folder)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedFolder === folder
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {folder} ({folderCounts[folder] || 0})
            </button>
          ))}
        </div>

        {query && (
          <p className="text-xs text-gray-500">
            Found {filtered.length} document{filtered.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <p className="text-sm text-gray-500">
            {query ? 'No documents match your search.' : 'No documents found.'}
          </p>
        </div>
      ) : (
        children(filtered)
      )}
    </div>
  )
}
