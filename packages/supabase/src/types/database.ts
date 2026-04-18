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
        Relationships: []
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
        Relationships: []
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
        Relationships: []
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
        Relationships: [
          { foreignKeyName: 'memberships_community_id_fkey'; columns: ['community_id']; referencedRelation: 'communities'; referencedColumns: ['id'] },
          { foreignKeyName: 'memberships_user_id_fkey'; columns: ['user_id']; referencedRelation: 'profiles'; referencedColumns: ['id'] },
          { foreignKeyName: 'memberships_unit_id_fkey'; columns: ['unit_id']; referencedRelation: 'units'; referencedColumns: ['id'] },
        ]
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
        Relationships: [
          { foreignKeyName: 'invoices_community_id_fkey'; columns: ['community_id']; referencedRelation: 'communities'; referencedColumns: ['id'] },
          { foreignKeyName: 'invoices_unit_id_fkey'; columns: ['unit_id']; referencedRelation: 'units'; referencedColumns: ['id'] },
        ]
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
        Relationships: []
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
        Relationships: [
          { foreignKeyName: 'announcements_author_id_fkey'; columns: ['author_id']; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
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
        Relationships: [
          { foreignKeyName: 'documents_uploaded_by_fkey'; columns: ['uploaded_by']; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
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
        Relationships: [
          { foreignKeyName: 'maintenance_requests_community_id_fkey'; columns: ['community_id']; referencedRelation: 'communities'; referencedColumns: ['id'] },
          { foreignKeyName: 'maintenance_requests_unit_id_fkey'; columns: ['unit_id']; referencedRelation: 'units'; referencedColumns: ['id'] },
          { foreignKeyName: 'maintenance_requests_submitted_by_fkey'; columns: ['submitted_by']; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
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
        Relationships: [
          { foreignKeyName: 'violations_community_id_fkey'; columns: ['community_id']; referencedRelation: 'communities'; referencedColumns: ['id'] },
          { foreignKeyName: 'violations_unit_id_fkey'; columns: ['unit_id']; referencedRelation: 'units'; referencedColumns: ['id'] },
          { foreignKeyName: 'violations_reported_by_fkey'; columns: ['reported_by']; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
      }
      events: {
        Row: {
          id: string
          community_id: string
          created_by: string | null
          title: string
          description: string | null
          location: string | null
          starts_at: string
          ends_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          community_id: string
          created_by?: string | null
          title: string
          description?: string | null
          location?: string | null
          starts_at: string
          ends_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          community_id?: string
          created_by?: string | null
          title?: string
          description?: string | null
          location?: string | null
          starts_at?: string
          ends_at?: string | null
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'events_community_id_fkey'; columns: ['community_id']; referencedRelation: 'communities'; referencedColumns: ['id'] },
          { foreignKeyName: 'events_created_by_fkey'; columns: ['created_by']; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
      }
      polls: {
        Row: {
          id: string
          community_id: string
          created_by: string | null
          question: string
          options: Json
          one_vote_per_unit: boolean
          anonymous: boolean
          closes_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          community_id: string
          created_by?: string | null
          question: string
          options: Json
          one_vote_per_unit?: boolean
          anonymous?: boolean
          closes_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          community_id?: string
          created_by?: string | null
          question?: string
          options?: Json
          one_vote_per_unit?: boolean
          anonymous?: boolean
          closes_at?: string | null
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: 'polls_community_id_fkey'; columns: ['community_id']; referencedRelation: 'communities'; referencedColumns: ['id'] },
          { foreignKeyName: 'polls_created_by_fkey'; columns: ['created_by']; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
      }
      poll_votes: {
        Row: {
          id: string
          poll_id: string
          unit_id: string | null
          user_id: string | null
          selected_option: number
          voted_at: string
        }
        Insert: {
          id?: string
          poll_id: string
          unit_id?: string | null
          user_id?: string | null
          selected_option: number
          voted_at?: string
        }
        Update: {
          id?: string
          poll_id?: string
          unit_id?: string | null
          user_id?: string | null
          selected_option?: number
          voted_at?: string
        }
        Relationships: [
          { foreignKeyName: 'poll_votes_poll_id_fkey'; columns: ['poll_id']; referencedRelation: 'polls'; referencedColumns: ['id'] },
          { foreignKeyName: 'poll_votes_unit_id_fkey'; columns: ['unit_id']; referencedRelation: 'units'; referencedColumns: ['id'] },
          { foreignKeyName: 'poll_votes_user_id_fkey'; columns: ['user_id']; referencedRelation: 'profiles'; referencedColumns: ['id'] },
        ]
      }
    }
    Views: Record<string, never>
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
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
