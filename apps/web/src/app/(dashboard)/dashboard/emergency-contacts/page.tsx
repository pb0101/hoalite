import { redirect } from 'next/navigation'
import { Phone, Mail, AlertCircle } from 'lucide-react'
import { getActiveMembership } from '@/lib/membership'
import { createClient } from '@/lib/supabase/server'
import { AddContactButton } from './add-contact-button'
import { DeleteContactButton } from './delete-contact-button'

export default async function EmergencyContactsPage() {
  const membership = await getActiveMembership()
  if (!membership) redirect('/dashboard')

  const { communityId, role } = membership
  const isBoard = ['president', 'treasurer', 'secretary', 'board_member'].includes(role)

  if (!isBoard) {
    return (
      <div className="p-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
          <p className="text-gray-600">Only board members can view emergency contacts.</p>
        </div>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: contacts } = await supabase
    .from('emergency_contacts')
    .select('id, name, title, phone, email, notes')
    .eq('community_id', communityId)
    .order('created_at', { ascending: true })

  const contactList = contacts ?? []

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Emergency Contacts</h1>
          <p className="text-gray-500 mt-1 text-sm">Important phone numbers and contacts</p>
        </div>
        <AddContactButton communityId={communityId} />
      </div>

      {contactList.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 flex flex-col items-center justify-center py-16 text-center">
          <Phone className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-sm font-medium text-gray-500">No emergency contacts yet</p>
          <p className="text-xs text-gray-400 mt-1">Add important phone numbers using the button above</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contactList.map((contact) => (
            <div key={contact.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{contact.name}</h3>
                  {contact.title && (
                    <p className="text-sm text-gray-600 mt-0.5">{contact.title}</p>
                  )}
                </div>
                <DeleteContactButton contactId={contact.id} communityId={communityId} />
              </div>

              <div className="space-y-2">
                {contact.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                    <a href={`tel:${contact.phone}`} className="text-indigo-600 hover:text-indigo-700">
                      {contact.phone}
                    </a>
                  </div>
                )}
                {contact.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                    <a href={`mailto:${contact.email}`} className="text-indigo-600 hover:text-indigo-700">
                      {contact.email}
                    </a>
                  </div>
                )}
              </div>

              {contact.notes && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-900">
                  {contact.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Quick reference card */}
      {contactList.length > 0 && (
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-blue-900 mb-2">Quick Reference</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {contactList.map((contact) => (
                  <div key={contact.id} className="text-blue-800">
                    <p className="font-medium">{contact.name}</p>
                    {contact.phone && <p>{contact.phone}</p>}
                    {contact.email && <p>{contact.email}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
