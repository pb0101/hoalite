export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type MembershipRole = 'president' | 'treasurer' | 'secretary' | 'board_member' | 'resident'
export type MembershipStatus = 'active' | 'inactive' | 'pending'
export type InvoiceStatus = 'pending' | 'paid' | 'overdue' | 'cancelled'
export type PaymentMethod = 'card' | 'ach' | 'check' | 'cash' | 'other'
export type AnnouncementPriority = 'normal' | 'urgent'
export type AnnouncementTarget = 'all' | 'board' | 'custom'
export type RequestStatus = 'submitted' | 'acknowledged' | 'in_progress' | 'resolved' | 'closed'
export type ViolationStatus = 'open' | 'notice_sent' | 'fined' | 'resolved' | 'appealed'

export interface Database {
  public: {
    Tables: {
      communities: {
        Row: {
          id: string
          name: string
          address: string | null
          unit_count: number
          settings: Json
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          address?: string | null
          unit_count?: number
          settings?: Json
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          address?: string | null
          unit_count?: number
          settings?: Json
          created_at?: string
        }
      }
      units: {
        Row: {
          id: string
          community_id: string
          unit_number: string
          address: string | null
          status: 'occupied' | 'vacant'
          created_at: string
        }
        Insert: {
          id?: string
          community_id: string
          unit_number: string
          address?: string | null
          status?: 'occupied' | 'vacant'
          created_at?: string
        }
        Update: {
          id?: string
          community_id?: string
          unit_number?: string
          address?: string | null
          status?: 'occupied' | 'vacant'
          created_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          full_name: string | null
          phone: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          phone?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          phone?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      memberships: {
        Row: {
          id: string
          user_id: string
          community_id: string
          unit_id: string | null
          role: MembershipRole
          status: MembershipStatus
          joined_at: string
        }
        Insert: {
          id?: string
          user_id: string
          community_id: string
          unit_id?: string | null
          role?: MembershipRole
          status?: MembershipStatus
          joined_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          community_id?: string
          unit_id?: string | null
          role?: MembershipRole
          status?: MembershipStatus
          joined_at?: string
        }
      }
      invoices: {
        Row: {
          id: string
          community_id: string
          unit_id: string
          amount: number
          late_fee: number
          description: string
          due_date: string
          status: InvoiceStatus
          stripe_invoice_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          community_id: string
          unit_id: string
          amount: number
          late_fee?: number
          description?: string
          due_date: string
          status?: InvoiceStatus
          stripe_invoice_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          community_id?: string
          unit_id?: string
          amount?: number
          late_fee?: number
          description?: string
          due_date?: string
          status?: InvoiceStatus
          stripe_invoice_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          invoice_id: string
          amount: number
          method: PaymentMethod
          stripe_payment_id: string | null
          notes: string | null
          paid_at: string
          recorded_by: string | null
        }
        Insert: {
          id?: string
          invoice_id: string
          amount: number
          method: PaymentMethod
          stripe_payment_id?: string | null
          notes?: string | null
          paid_at?: string
          recorded_by?: string | null
        }
        Update: {
          id?: string
          invoice_id?: string
          amount?: number
          method?: PaymentMethod
          stripe_payment_id?: string | null
          notes?: string | null
          paid_at?: string
          recorded_by?: string | null
        }
      }
      announcements: {
        Row: {
          id: string
          community_id: string
          author_id: string | null
          title: string
          body: string
          priority: AnnouncementPriority
          target: AnnouncementTarget
          published_at: string
          created_at: string
        }
        Insert: {
          id?: string
          community_id: string
          author_id?: string | null
          title: string
          body: string
          priority?: AnnouncementPriority
          target?: AnnouncementTarget
          published_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          community_id?: string
          author_id?: string | null
          title?: string
          body?: string
          priority?: AnnouncementPriority
          target?: AnnouncementTarget
          published_at?: string
          created_at?: string
        }
      }
      documents: {
        Row: {
          id: string
          community_id: string
          uploaded_by: string | null
          folder: string
          filename: string
          storage_path: string
          file_size: number | null
          mime_type: string | null
          version: number
          created_at: string
        }
        Insert: {
          id?: string
          community_id: string
          uploaded_by?: string | null
          folder?: string
          filename: string
          storage_path: string
          file_size?: number | null
          mime_type?: string | null
          version?: number
          created_at?: string
        }
        Update: {
          id?: string
          community_id?: string
          uploaded_by?: string | null
          folder?: string
          filename?: string
          storage_path?: string
          file_size?: number | null
          mime_type?: string | null
          version?: number
          created_at?: string
        }
      }
      maintenance_requests: {
        Row: {
          id: string
          community_id: string
          unit_id: string | null
          submitted_by: string | null
          assigned_to: string | null
          category: string
          description: string
          photo_urls: string[]
          status: RequestStatus
          due_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          community_id: string
          unit_id?: string | null
          submitted_by?: string | null
          assigned_to?: string | null
          category: string
          description: string
          photo_urls?: string[]
          status?: RequestStatus
          due_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          community_id?: string
          unit_id?: string | null
          submitted_by?: string | null
          assigned_to?: string | null
          category?: string
          description?: string
          photo_urls?: string[]
          status?: RequestStatus
          due_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      violations: {
        Row: {
          id: string
          community_id: string
          unit_id: string
          reported_by: string | null
          type: string
          description: string
          photo_urls: string[]
          fine_amount: number
          status: ViolationStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          community_id: string
          unit_id: string
          reported_by?: string | null
          type: string
          description: string
          photo_urls?: string[]
          fine_amount?: number
          status?: ViolationStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          community_id?: string
          unit_id?: string
          reported_by?: string | null
          type?: string
          description?: string
          photo_urls?: string[]
          fine_amount?: number
          status?: ViolationStatus
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {}
    Functions: {
      is_member: {
        Args: { community: string }
        Returns: boolean
      }
      is_board: {
        Args: { community: string }
        Returns: boolean
      }
    }
    Enums: {}
  }
}
