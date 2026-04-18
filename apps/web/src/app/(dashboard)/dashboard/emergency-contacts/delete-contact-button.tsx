'use client'

import { deleteContact } from './actions'
import { Trash2 } from 'lucide-react'

export function DeleteContactButton({
  contactId,
  communityId,
}: {
  contactId: string
  communityId: string
}) {
  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this contact?')) {
      return
    }

    const formData = new FormData()
    formData.append('contact_id', contactId)
    formData.append('community_id', communityId)

    await deleteContact(formData)
  }

  return (
    <button
      onClick={handleDelete}
      className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
      title="Delete contact"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  )
}
