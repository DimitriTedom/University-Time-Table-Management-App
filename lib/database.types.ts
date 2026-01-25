// =====================================================
// TYPES TYPESCRIPT POUR SUPABASE
// =====================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'admin' | 'teacher' | 'student'

export type CourseType = 'CM' | 'TD' | 'TP' | 'Projet'

export type Level = 'L1' | 'L2' | 'L3' | 'M1' | 'M2'

export type RoomType = 'Amphithéâtre' | 'Salle TD' | 'Laboratoire' | 'Salle informatique'

export type ScheduleStatus = 'scheduled' | 'cancelled' | 'completed' | 'rescheduled'

export type ConflictResolutionStatus = 'pending' | 'resolved' | 'ignored'

export type NotificationType = 'info' | 'warning' | 'error' | 'success' | 'schedule_change'

export type AssignmentType = 'titular' | 'assistant' | 'substitute'

// =====================================================
// DATABASE TYPES
// =====================================================

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string
          role: UserRole
          phone: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
          is_active: boolean
        }
        Insert: {
          id?: string
          email: string
          full_name: string
          role: UserRole
          phone?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
          is_active?: boolean
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          role?: UserRole
          phone?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
          is_active?: boolean
        }
      }
      departments: {
        Row: {
          id: string
          name: string
          code: string
          description: string | null
          head_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          code: string
          description?: string | null
          head_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          code?: string
          description?: string | null
          head_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      programs: {
        Row: {
          id: string
          name: string
          code: string
          level: Level
          department_id: string | null
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          code: string
          level: Level
          department_id?: string | null
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          code?: string
          level?: Level
          department_id?: string | null
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      courses: {
        Row: {
          id: string
          name: string
          code: string
          description: string | null
          credits: number
          hours_per_week: number
          course_type: CourseType | null
          program_id: string | null
          semester: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          code: string
          description?: string | null
          credits?: number
          hours_per_week?: number
          course_type?: CourseType | null
          program_id?: string | null
          semester?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          code?: string
          description?: string | null
          credits?: number
          hours_per_week?: number
          course_type?: CourseType | null
          program_id?: string | null
          semester?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      teachers: {
        Row: {
          id: string
          user_id: string | null
          matricule: string
          specialization: string | null
          department_id: string | null
          grade: string | null
          is_permanent: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          matricule: string
          specialization?: string | null
          department_id?: string | null
          grade?: string | null
          is_permanent?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          matricule?: string
          specialization?: string | null
          department_id?: string | null
          grade?: string | null
          is_permanent?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      students: {
        Row: {
          id: string
          user_id: string | null
          matricule: string
          program_id: string | null
          admission_year: number
          current_level: Level | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          matricule: string
          program_id?: string | null
          admission_year: number
          current_level?: Level | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          matricule?: string
          program_id?: string | null
          admission_year?: number
          current_level?: Level | null
          created_at?: string
          updated_at?: string
        }
      }
      classrooms: {
        Row: {
          id: string
          name: string
          building: string | null
          capacity: number
          room_type: RoomType | null
          has_projector: boolean
          has_computers: boolean
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          building?: string | null
          capacity?: number
          room_type?: RoomType | null
          has_projector?: boolean
          has_computers?: boolean
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          building?: string | null
          capacity?: number
          room_type?: RoomType | null
          has_projector?: boolean
          has_computers?: boolean
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      academic_years: {
        Row: {
          id: string
          year_label: string
          start_date: string
          end_date: string
          is_current: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          year_label: string
          start_date: string
          end_date: string
          is_current?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          year_label?: string
          start_date?: string
          end_date?: string
          is_current?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      time_slots: {
        Row: {
          id: string
          day_of_week: number
          start_time: string
          end_time: string
          slot_type: string | null
          created_at: string
        }
        Insert: {
          id?: string
          day_of_week: number
          start_time: string
          end_time: string
          slot_type?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          day_of_week?: number
          start_time?: string
          end_time?: string
          slot_type?: string | null
          created_at?: string
        }
      }
      schedules: {
        Row: {
          id: string
          course_id: string | null
          teacher_id: string | null
          classroom_id: string | null
          time_slot_id: string | null
          academic_year_id: string | null
          program_id: string | null
          week_number: number | null
          is_recurring: boolean
          specific_date: string | null
          status: ScheduleStatus
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          course_id?: string | null
          teacher_id?: string | null
          classroom_id?: string | null
          time_slot_id?: string | null
          academic_year_id?: string | null
          program_id?: string | null
          week_number?: number | null
          is_recurring?: boolean
          specific_date?: string | null
          status?: ScheduleStatus
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          course_id?: string | null
          teacher_id?: string | null
          classroom_id?: string | null
          time_slot_id?: string | null
          academic_year_id?: string | null
          program_id?: string | null
          week_number?: number | null
          is_recurring?: boolean
          specific_date?: string | null
          status?: ScheduleStatus
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      schedule_conflicts: {
        Row: {
          id: string
          schedule1_id: string | null
          schedule2_id: string | null
          conflict_type: string
          description: string | null
          resolution_status: ConflictResolutionStatus
          resolved_at: string | null
          resolved_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          schedule1_id?: string | null
          schedule2_id?: string | null
          conflict_type: string
          description?: string | null
          resolution_status?: ConflictResolutionStatus
          resolved_at?: string | null
          resolved_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          schedule1_id?: string | null
          schedule2_id?: string | null
          conflict_type?: string
          description?: string | null
          resolution_status?: ConflictResolutionStatus
          resolved_at?: string | null
          resolved_by?: string | null
          created_at?: string
        }
      }
      teacher_availability: {
        Row: {
          id: string
          teacher_id: string | null
          day_of_week: number
          start_time: string
          end_time: string
          is_available: boolean
          reason: string | null
          created_at: string
        }
        Insert: {
          id?: string
          teacher_id?: string | null
          day_of_week: number
          start_time: string
          end_time: string
          is_available?: boolean
          reason?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          teacher_id?: string | null
          day_of_week?: number
          start_time?: string
          end_time?: string
          is_available?: boolean
          reason?: string | null
          created_at?: string
        }
      }
      course_assignments: {
        Row: {
          id: string
          course_id: string | null
          teacher_id: string | null
          academic_year_id: string | null
          assignment_type: AssignmentType | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          course_id?: string | null
          teacher_id?: string | null
          academic_year_id?: string | null
          assignment_type?: AssignmentType | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          course_id?: string | null
          teacher_id?: string | null
          academic_year_id?: string | null
          assignment_type?: AssignmentType | null
          created_at?: string
          updated_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string | null
          title: string
          message: string
          type: NotificationType | null
          is_read: boolean
          related_schedule_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          title: string
          message: string
          type?: NotificationType | null
          is_read?: boolean
          related_schedule_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          title?: string
          message?: string
          type?: NotificationType | null
          is_read?: boolean
          related_schedule_id?: string | null
          created_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          table_name: string
          record_id: string | null
          old_data: Json | null
          new_data: Json | null
          ip_address: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: string
          table_name: string
          record_id?: string | null
          old_data?: Json | null
          new_data?: Json | null
          ip_address?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: string
          table_name?: string
          record_id?: string | null
          old_data?: Json | null
          new_data?: Json | null
          ip_address?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_teacher_user: {
        Args: {
          p_email: string
          p_full_name: string
          p_matricule: string
          p_department_id: string
          p_specialization?: string
          p_grade?: string
        }
        Returns: string
      }
      create_student_user: {
        Args: {
          p_email: string
          p_full_name: string
          p_matricule: string
          p_program_id: string
          p_admission_year: number
          p_current_level: Level
        }
        Returns: string
      }
      get_student_schedule: {
        Args: {
          p_student_id: string
          p_academic_year_id: string
        }
        Returns: {
          schedule_id: string
          course_name: string
          course_code: string
          teacher_name: string
          classroom_name: string
          day_of_week: number
          start_time: string
          end_time: string
          course_type: CourseType
        }[]
      }
      get_teacher_schedule: {
        Args: {
          p_teacher_id: string
          p_academic_year_id: string
        }
        Returns: {
          schedule_id: string
          course_name: string
          course_code: string
          program_name: string
          classroom_name: string
          day_of_week: number
          start_time: string
          end_time: string
          course_type: CourseType
        }[]
      }
      is_classroom_available: {
        Args: {
          p_classroom_id: string
          p_time_slot_id: string
          p_academic_year_id: string
          p_week_number?: number
          p_specific_date?: string
        }
        Returns: boolean
      }
      get_schedule_statistics: {
        Args: {
          p_academic_year_id: string
        }
        Returns: {
          total_schedules: number
          active_schedules: number
          cancelled_schedules: number
          total_conflicts: number
          unresolved_conflicts: number
        }[]
      }
    }
    Enums: {
      user_role: UserRole
      course_type: CourseType
      level: Level
      room_type: RoomType
      schedule_status: ScheduleStatus
      conflict_resolution_status: ConflictResolutionStatus
      notification_type: NotificationType
      assignment_type: AssignmentType
    }
  }
}
