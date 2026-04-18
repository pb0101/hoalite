import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

export const FROM_EMAIL = 'noreply@hoalite.app'
export const FROM_NAME = 'HOA Lite'
export const FROM = `${FROM_NAME} <${FROM_EMAIL}>`

function assertResendConfigured() {
  if (!resend) {
    throw new Error('Resend API key not configured. Set RESEND_API_KEY in .env.local')
  }
}

export async function sendAnnouncementEmail({
  to,
  communityName,
  title,
  content,
  priority,
}: {
  to: string
  communityName: string
  title: string
  content: string
  priority: 'normal' | 'urgent'
}) {
  assertResendConfigured()

  const borderColor = priority === 'urgent' ? '#ef4444' : '#6b7280'

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 24px; color: #111827;">${communityName}</h1>
        <p style="margin: 8px 0 0 0; font-size: 14px; color: #6b7280;">New Announcement</p>
      </div>

      <div style="background: white; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px; padding: 32px;">
        <div style="border-left: 4px solid ${borderColor}; padding-left: 16px;">
          <h2 style="margin: 0 0 8px 0; color: #111827; font-size: 20px;">${title}</h2>
          ${priority === 'urgent' ? '<p style="margin: 0 0 16px 0; color: #dc2626; font-weight: 500;">🔴 URGENT</p>' : ''}
        </div>

        <div style="margin: 24px 0; color: #374151; line-height: 1.6; white-space: pre-wrap;">
          ${escapeHtml(content)}
        </div>

        <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #e5e7eb;">
          <p style="margin: 0; font-size: 12px; color: #9ca3af;">
            You're receiving this because you're a member of ${communityName}.
          </p>
        </div>
      </div>
    </div>
  `

  try {
    const result = await resend!.emails.send({
      from: FROM,
      to,
      subject: `${priority === 'urgent' ? '[URGENT] ' : ''}${title} - ${communityName}`,
      html,
    })

    return result
  } catch (error) {
    console.error('Failed to send announcement email:', error)
    throw error
  }
}

export async function sendInviteEmail({
  to,
  communityName,
  invitedBy,
  joinLink,
}: {
  to: string
  communityName: string
  invitedBy: string
  joinLink: string
}) {
  assertResendConfigured()

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); color: white; padding: 40px 20px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="margin: 0; font-size: 32px;">HOA Lite</h1>
        <p style="margin: 8px 0 0 0; font-size: 16px; opacity: 0.9;">Community Management</p>
      </div>

      <div style="background: white; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px; padding: 32px;">
        <p style="margin: 0 0 24px 0; font-size: 16px; color: #374151;">
          <strong>${invitedBy}</strong> has invited you to join <strong>${communityName}</strong> on HOA Lite.
        </p>

        <p style="margin: 0 0 24px 0; font-size: 14px; color: #6b7280;">
          HOA Lite is a simple community management platform for tracking dues, announcements, maintenance requests, and more.
        </p>

        <div style="text-align: center; margin: 32px 0;">
          <a href="${joinLink}" style="display: inline-block; background: #4f46e5; color: white; padding: 12px 32px; border-radius: 6px; text-decoration: none; font-weight: 500; font-size: 16px;">
            Accept Invitation
          </a>
        </div>

        <p style="margin: 32px 0 0 0; font-size: 12px; color: #9ca3af;">
          This link expires in 7 days. If you didn't expect this invitation, you can safely ignore this email.
        </p>
      </div>
    </div>
  `

  try {
    const result = await resend.emails.send({
      from: FROM,
      to,
      subject: `${invitedBy} invited you to ${communityName} on HOA Lite`,
      html,
    })

    return result
  } catch (error) {
    console.error('Failed to send invite email:', error)
    throw error
  }
}

export async function sendDueReminderEmail({
  to,
  communityName,
  amount,
  dueDate,
  paymentLink,
}: {
  to: string
  communityName: string
  amount: number
  dueDate: string
  paymentLink: string
}) {
  assertResendConfigured()

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #fff7ed; border-left: 4px solid #f97316; padding: 16px; border-radius: 4px; margin-bottom: 24px;">
        <p style="margin: 0; font-weight: 500; color: #92400e;">Payment Due</p>
      </div>

      <p style="margin: 0 0 16px 0; font-size: 16px; color: #374151;">
        Your monthly dues payment for <strong>${communityName}</strong> is due on <strong>${dueDate}</strong>.
      </p>

      <div style="background: #f3f4f6; padding: 16px; border-radius: 6px; margin: 24px 0;">
        <p style="margin: 0 0 8px 0; font-size: 12px; color: #6b7280; text-transform: uppercase;">Amount Due</p>
        <p style="margin: 0; font-size: 28px; font-weight: bold; color: #111827;">$${amount.toFixed(2)}</p>
      </div>

      <div style="text-align: center; margin: 32px 0;">
        <a href="${paymentLink}" style="display: inline-block; background: #10b981; color: white; padding: 12px 32px; border-radius: 6px; text-decoration: none; font-weight: 500;">
          Pay Now
        </a>
      </div>

      <p style="margin: 24px 0 0 0; font-size: 12px; color: #9ca3af;">
        If you've already paid, please disregard this message. Thank you!
      </p>
    </div>
  `

  try {
    const result = await resend.emails.send({
      from: FROM,
      to,
      subject: `Payment Due: ${communityName} – $${amount.toFixed(2)}`,
      html,
    })

    return result
  } catch (error) {
    console.error('Failed to send due reminder email:', error)
    throw error
  }
}

export async function sendMaintenanceStatusEmail({
  to,
  communityName,
  category,
  status,
  requestLink,
}: {
  to: string
  communityName: string
  category: string
  status: string
  requestLink: string
}) {
  assertResendConfigured()

  const statusLabels: Record<string, { label: string; color: string }> = {
    submitted: { label: 'Submitted', color: '#3b82f6' },
    acknowledged: { label: 'Acknowledged', color: '#f59e0b' },
    in_progress: { label: 'In Progress', color: '#f97316' },
    resolved: { label: 'Resolved', color: '#10b981' },
    closed: { label: 'Closed', color: '#6b7280' },
  }

  const statusInfo = statusLabels[status] || { label: status, color: '#6b7280' }

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px 8px 0 0;">
        <h1 style="margin: 0; font-size: 20px; color: #111827;">${communityName}</h1>
        <p style="margin: 8px 0 0 0; font-size: 14px; color: #6b7280;">Maintenance Request Update</p>
      </div>

      <div style="background: white; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px; padding: 32px;">
        <div style="background: ${statusInfo.color}15; border-left: 4px solid ${statusInfo.color}; padding: 16px; margin-bottom: 24px; border-radius: 4px;">
          <p style="margin: 0; font-weight: 600; color: ${statusInfo.color}; font-size: 16px;">Status Update: ${statusInfo.label}</p>
        </div>

        <p style="margin: 0 0 16px 0; font-size: 16px; color: #374151;">
          Your <strong>${category}</strong> maintenance request has been updated.
        </p>

        <div style="background: #f9fafb; padding: 16px; border-radius: 6px; margin: 24px 0;">
          <p style="margin: 0 0 8px 0; font-size: 12px; color: #6b7280; text-transform: uppercase;">Current Status</p>
          <p style="margin: 0; font-size: 18px; font-weight: 600; color: ${statusInfo.color};">${statusInfo.label}</p>
        </div>

        <div style="text-align: center; margin: 32px 0;">
          <a href="${requestLink}" style="display: inline-block; background: #4f46e5; color: white; padding: 12px 32px; border-radius: 6px; text-decoration: none; font-weight: 500;">
            View Request
          </a>
        </div>

        <p style="margin: 24px 0 0 0; font-size: 12px; color: #9ca3af;">
          You're receiving this because you submitted a maintenance request to ${communityName}.
        </p>
      </div>
    </div>
  `

  try {
    const result = await resend.emails.send({
      from: FROM,
      to,
      subject: `Maintenance Request Update: ${statusInfo.label} - ${communityName}`,
      html,
    })

    return result
  } catch (error) {
    console.error('Failed to send maintenance status email:', error)
    throw error
  }
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  return text.replace(/[&<>"']/g, (char) => map[char])
}
