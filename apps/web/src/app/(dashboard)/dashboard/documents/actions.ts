'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function uploadDocument(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const folder = (formData.get('folder') as string) || 'General'
  const file = formData.get('file') as File

  if (!file || file.size === 0) return { error: 'No file selected.' }
  if (file.size > 25 * 1024 * 1024) return { error: 'File must be under 25 MB.' }

  const ext = file.name.split('.').pop()
  const storagePath = `${communityId}/${folder}/${Date.now()}_${file.name}`

  const { error: uploadError } = await supabase.storage
    .from('documents')
    .upload(storagePath, file, { contentType: file.type, upsert: false })

  if (uploadError) return { error: uploadError.message }

  const { error: dbError } = await supabase.from('documents').insert({
    community_id: communityId,
    uploaded_by: user.id,
    folder,
    filename: file.name,
    storage_path: storagePath,
    file_size: file.size,
    mime_type: file.type || `application/${ext}`,
  })

  if (dbError) {
    await supabase.storage.from('documents').remove([storagePath])
    return { error: dbError.message }
  }

  revalidatePath('/dashboard/documents')
  return { success: true }
}

export async function deleteDocument(documentId: string, storagePath: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  await supabase.storage.from('documents').remove([storagePath])

  const { error } = await supabase.from('documents').delete().eq('id', documentId)
  if (error) return { error: error.message }

  revalidatePath('/dashboard/documents')
  return { success: true }
}
