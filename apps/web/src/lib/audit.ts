import { createAdminClient } from './supabase/admin'

export type AuditAction =
  | 'announcement.created'
  | 'announcement.deleted'
  | 'invoice.created'
  | 'invoice.updated'
  | 'invoice.paid'
  | 'payment.recorded'
  | 'event.created'
  | 'event.updated'
  | 'event.deleted'
  | 'poll.created'
  | 'poll.voted'
  | 'poll.deleted'
  | 'resident.invited'
  | 'resident.removed'
  | 'maintenance.submitted'
  | 'maintenance.updated'
  | 'violation.created'
  | 'violation.updated'
  | 'document.uploaded'
  | 'document.deleted'

export async function logAudit(
  communityId: string,
  userId: string,
  action: AuditAction,
  details?: Record<string, any>
) {
  try {
    const admin = createAdminClient()
    await admin.from('audit_logs').insert({
      community_id: communityId,
      user_id: userId,
      action,
      details: details || null,
    })
  } catch (error) {
    console.error('Failed to log audit:', error)
    // Don't fail the operation if audit logging fails
  }
}
