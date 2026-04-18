'use client'

import { useState } from 'react'
import { ChevronsUpDown, Check } from 'lucide-react'
import { switchCommunity } from '@/app/actions/switch-community'

type Community = { id: string; name: string }

export function CommunitySwitcher({
  current,
  all,
}: {
  current: Community
  all: Community[]
}) {
  const [open, setOpen] = useState(false)

  if (all.length <= 1) {
    return (
      <div className="px-6 py-5 border-b border-gray-700">
        <span className="text-sm font-semibold text-white truncate block">{current.name}</span>
        <span className="text-xs text-gray-400">HOA Lite</span>
      </div>
    )
  }

  return (
    <div className="relative border-b border-gray-700">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full px-6 py-5 flex items-center justify-between gap-2 hover:bg-gray-800 transition-colors"
      >
        <div className="min-w-0 text-left">
          <span className="text-sm font-semibold text-white truncate block">{current.name}</span>
          <span className="text-xs text-gray-400">HOA Lite</span>
        </div>
        <ChevronsUpDown className="w-4 h-4 text-gray-400 shrink-0" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 right-0 z-20 bg-gray-800 border border-gray-700 rounded-b-lg shadow-xl overflow-hidden">
            {all.map((c) => (
              <form key={c.id} action={switchCommunity}>
                <input type="hidden" name="community_id" value={c.id} />
                <button
                  type="submit"
                  className="w-full px-4 py-3 text-left text-sm text-gray-200 hover:bg-gray-700 flex items-center gap-3 transition-colors"
                >
                  <Check className={`w-3.5 h-3.5 shrink-0 ${c.id === current.id ? 'text-indigo-400' : 'invisible'}`} />
                  <span className="truncate">{c.name}</span>
                </button>
              </form>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
