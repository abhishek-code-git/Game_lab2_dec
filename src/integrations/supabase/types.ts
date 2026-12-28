export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          action: string
          actor: string | null
          created_at: string
          entity: string
          entity_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          created_at?: string
          entity: string
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor?: string | null
          created_at?: string
          entity?: string
          entity_id?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_log_actor_fkey"
            columns: ["actor"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      adult_pin_credentials: {
        Row: {
          pin_hash: string
          profile_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          pin_hash: string
          profile_id: string
          updated_at?: string
        }
        Update: {
          pin_hash?: string
          profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "adult_pin_credentials_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      announcement_reads: {
        Row: {
          announcement_id: string
          read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          read_at?: string
          user_id: string
        }
        Update: {
          announcement_id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_reads_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          audience: string
          author_id: string
          body: string
          created_at: string
          id: string
          pinned: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          author_id: string
          body: string
          created_at?: string
          id?: string
          pinned?: boolean
          title: string
        }
        Update: {
          audience?: string
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          pinned?: boolean
          title?: string
        }
        Relationships: []
      }
      assignments: {
        Row: {
          assigned_by: string | null
          class_id: string
          game_id: string
          id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          class_id: string
          game_id: string
          id?: string
          week_start: string
        }
        Update: {
          assigned_by?: string | null
          class_id?: string
          game_id?: string
          id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
      class_teachers: {
        Row: {
          assigned_by: string | null
          class_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          class_id: string
          user_id: string
        }
        Update: {
          assigned_by?: string | null
          class_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_teachers_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_teachers_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_teachers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          academic_year?: string
          age_group: string
          curriculum_level?: string
          id: string
          name: string
          section: string | null
        }
        ComputedFields: never
        Insert: {
          academic_year?: string
          age_group: string
          curriculum_level?: string
          id?: string
          name: string
          section?: string | null
        }
        Update: {
          academic_year?: string
          age_group?: string
          curriculum_level?: string
          id?: string
          name?: string
          section?: string | null
        }
        Relationships: []
      }
      child_portfolios: {
        Row: {
          class_id: string
          created_at: string
          entry_type: string
          id: string
          media_url: string | null
          note: string
          outcome_code: string
          recorded_by: string
          session_id: string | null
          student_id: string | null
          theme_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          created_at?: string
          entry_type: string
          id?: string
          media_url?: string | null
          note?: string
          outcome_code?: string
          recorded_by: string
          session_id?: string | null
          student_id?: string | null
          theme_id: string
          title: string
        }
        Update: {
          class_id?: string
          created_at?: string
          entry_type?: string
          id?: string
          media_url?: string | null
          note?: string
          outcome_code?: string
          recorded_by?: string
          session_id?: string | null
          student_id?: string | null
          theme_id?: string
          title?: string
        }
        Relationships: []
      }
      curriculum_lesson_plans: {
        Row: {
          competency_code: string
          created_at: string
          created_by: string | null
          curricular_goal: string
          curriculum_level: string
          developmental_goal: string
          duration_min: number
          enabled_steps: Json
          game_slug: string
          hands_on_activity_en: string
          hands_on_activity_hi: string
          id: string
          interaction_mode: string
          intro_prompt_en: string
          intro_prompt_hi: string
          is_source_prescribed: boolean
          language: string
          learning_objective_en: string
          learning_objective_hi: string
          materials: string
          observation_guidance_en: string
          outcome_code: string
          recap_question_en: string
          recap_question_hi: string
          source_doc: string
          source_page: string
          teacher_prep: string
          theme_id: string
          title_en: string
          title_hi: string
          updated_at: string
          week_range: string
        }
        ComputedFields: never
        Insert: {
          competency_code: string
          created_at?: string
          created_by?: string | null
          curricular_goal: string
          curriculum_level?: string
          developmental_goal?: string
          duration_min?: number
          enabled_steps?: Json
          game_slug?: string
          hands_on_activity_en?: string
          hands_on_activity_hi?: string
          id?: string
          interaction_mode?: string
          intro_prompt_en?: string
          intro_prompt_hi?: string
          is_source_prescribed?: boolean
          language?: string
          learning_objective_en: string
          learning_objective_hi?: string
          materials?: string
          observation_guidance_en?: string
          outcome_code: string
          recap_question_en?: string
          recap_question_hi?: string
          source_doc?: string
          source_page?: string
          teacher_prep?: string
          theme_id: string
          title_en: string
          title_hi?: string
          updated_at?: string
          week_range: string
        }
        Update: {
          competency_code?: string
          created_at?: string
          created_by?: string | null
          curricular_goal?: string
          curriculum_level?: string
          developmental_goal?: string
          duration_min?: number
          enabled_steps?: Json
          game_slug?: string
          hands_on_activity_en?: string
          hands_on_activity_hi?: string
          id?: string
          interaction_mode?: string
          intro_prompt_en?: string
          intro_prompt_hi?: string
          is_source_prescribed?: boolean
          language?: string
          learning_objective_en?: string
          learning_objective_hi?: string
          materials?: string
          observation_guidance_en?: string
          outcome_code?: string
          recap_question_en?: string
          recap_question_hi?: string
          source_doc?: string
          source_page?: string
          teacher_prep?: string
          theme_id?: string
          title_en?: string
          title_hi?: string
          updated_at?: string
          week_range?: string
        }
        Relationships: []
      }
      device_issues: {
        Row: {
          created_at: string
          description: string
          device_id: string
          id: string
          reported_by: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          device_id: string
          id?: string
          reported_by: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          device_id?: string
          id?: string
          reported_by?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_issues_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "device_issues_reported_by_fkey"
            columns: ["reported_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      device_routine_checks: {
        Row: {
          completed: boolean
          completed_by: string | null
          completed_on: string
          created_at: string
          id: string
          item_key: string
          routine_period: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_by?: string | null
          completed_on?: string
          created_at?: string
          id?: string
          item_key: string
          routine_period: string
        }
        Update: {
          completed?: boolean
          completed_by?: string | null
          completed_on?: string
          created_at?: string
          id?: string
          item_key?: string
          routine_period?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_routine_checks_completed_by_fkey"
            columns: ["completed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      devices: {
        Row: {
          device_type: string
          id: string
          issue_notes: string | null
          label: string
          last_checked: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          device_type?: string
          id?: string
          issue_notes?: string | null
          label: string
          last_checked?: string | null
          status?: string
        }
        Update: {
          device_type?: string
          id?: string
          issue_notes?: string | null
          label?: string
          last_checked?: string | null
          status?: string
        }
        Relationships: []
      }
      game_favourites: {
        Row: {
          created_at: string
          game_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          game_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          game_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_favourites_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
      games: {
        Row: {
          age_max: number
          age_min: number
          approved_at: string | null
          approved_by: string | null
          category: string
          config: NonNullable<Json>
          cover_image: string | null
          difficulty_default: number
          est_minutes: number
          id: string
          is_new: boolean
          languages: string[]
          levels: NonNullable<Json>
          offline_capable: boolean
          offline_pack: boolean
          skill_domains: string[]
          slug: string
          status: string
          tags: string[]
          template: string
          title_en: string
          title_hi: string
          topic: string
          voice_script: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          age_max: number
          age_min: number
          approved_at?: string | null
          approved_by?: string | null
          category?: string
          config?: NonNullable<Json>
          cover_image?: string | null
          difficulty_default?: number
          est_minutes?: number
          id?: string
          is_new?: boolean
          languages?: string[]
          levels?: NonNullable<Json>
          offline_capable?: boolean
          offline_pack?: boolean
          skill_domains?: string[]
          slug: string
          status?: string
          tags?: string[]
          template?: string
          title_en: string
          title_hi: string
          topic: string
          voice_script?: NonNullable<Json>
        }
        Update: {
          age_max?: number
          age_min?: number
          approved_at?: string | null
          approved_by?: string | null
          category?: string
          config?: NonNullable<Json>
          cover_image?: string | null
          difficulty_default?: number
          est_minutes?: number
          id?: string
          is_new?: boolean
          languages?: string[]
          levels?: NonNullable<Json>
          offline_capable?: boolean
          offline_pack?: boolean
          skill_domains?: string[]
          slug?: string
          status?: string
          tags?: string[]
          template?: string
          title_en?: string
          title_hi?: string
          topic?: string
          voice_script?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "games_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          link: string | null
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      observations: {
        Row: {
          class_id?: string | null
          competency_code?: string | null
          created_at: string
          id: string
          note: string
          observation_scope?: string
          outcome_code?: string | null
          quarter_tag?: string | null
          rating?: string | null
          session_id: string | null
          status?: string
          student_id: string | null
          teacher_id: string
          theme_id?: string | null
        }
        ComputedFields: never
        Insert: {
          class_id?: string | null
          competency_code?: string | null
          created_at?: string
          id?: string
          note: string
          observation_scope?: string
          outcome_code?: string | null
          quarter_tag?: string | null
          rating?: string | null
          session_id?: string | null
          status?: string
          student_id?: string | null
          teacher_id: string
          theme_id?: string | null
        }
        Update: {
          class_id?: string | null
          competency_code?: string | null
          created_at?: string
          id?: string
          note?: string
          observation_scope?: string
          outcome_code?: string | null
          quarter_tag?: string | null
          rating?: string | null
          session_id?: string | null
          status?: string
          student_id?: string | null
          teacher_id?: string
          theme_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "observations_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observations_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observations_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          is_active: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id: string
          is_active?: boolean
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          is_active?: boolean
        }
        Relationships: []
      }
      responses: {
        Row: {
          attempts: number
          correct: boolean
          id: string
          metrics: NonNullable<Json>
          session_id: string
          skill_domain: string | null
          skill_tag: string
          student_id: string | null
          task_index: number
          time_ms: number
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          correct?: boolean
          id?: string
          metrics?: NonNullable<Json>
          session_id: string
          skill_domain?: string | null
          skill_tag: string
          student_id?: string | null
          task_index: number
          time_ms?: number
        }
        Update: {
          attempts?: number
          correct?: boolean
          id?: string
          metrics?: NonNullable<Json>
          session_id?: string
          skill_domain?: string | null
          skill_tag?: string
          student_id?: string | null
          task_index?: number
          time_ms?: number
        }
        Relationships: [
          {
            foreignKeyName: "responses_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "responses_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      school_settings: {
        Row: {
          academic_year: string
          break_reminder_minutes: number
          data_retention_months: number
          enabled_languages: string[]
          id: string
          max_session_minutes: number
          school_name: string
          voice_settings: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          academic_year?: string
          break_reminder_minutes?: number
          data_retention_months?: number
          enabled_languages?: string[]
          id?: string
          max_session_minutes?: number
          school_name?: string
          voice_settings?: NonNullable<Json>
        }
        Update: {
          academic_year?: string
          break_reminder_minutes?: number
          data_retention_months?: number
          enabled_languages?: string[]
          id?: string
          max_session_minutes?: number
          school_name?: string
          voice_settings?: NonNullable<Json>
        }
        Relationships: []
      }
      session_students: {
        Row: {
          session_id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          session_id: string
          student_id: string
        }
        Update: {
          session_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_students_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_students_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          class_id: string
          completed: boolean
          ended_at: string | null
          game_id: string
          help_requests: number
          id: string
          language: string
          mode: string
          paused_total_ms: number
          started_at: string
          status: string
          teacher_id: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          completed?: boolean
          ended_at?: string | null
          game_id: string
          help_requests?: number
          id?: string
          language: string
          mode: string
          paused_total_ms?: number
          started_at?: string
          status?: string
          teacher_id: string
        }
        Update: {
          class_id?: string
          completed?: boolean
          ended_at?: string | null
          game_id?: string
          help_requests?: number
          id?: string
          language?: string
          mode?: string
          paused_total_ms?: number
          started_at?: string
          status?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stickers: {
        Row: {
          earned_at: string
          id: string
          session_id: string | null
          sticker_key: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          earned_at?: string
          id?: string
          session_id?: string | null
          sticker_key: string
          student_id: string
        }
        Update: {
          earned_at?: string
          id?: string
          session_id?: string | null
          sticker_key?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stickers_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stickers_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_groups: {
        Row: {
          class_id: string
          created_at: string
          created_by: string
          id: string
          name: string
          student_ids: string[]
        }
        ComputedFields: never
        Insert: {
          class_id: string
          created_at?: string
          created_by: string
          id?: string
          name: string
          student_ids?: string[]
        }
        Update: {
          class_id?: string
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          student_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "student_groups_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          active: boolean
          avatar_emoji: string
          class_id: string
          code: string
          display_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          avatar_emoji?: string
          class_id: string
          code: string
          display_name: string
          id?: string
        }
        Update: {
          active?: boolean
          avatar_emoji?: string
          class_id?: string
          code?: string
          display_name?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      training_items: {
        Row: {
          completed_at: string | null
          created_at: string
          due_date: string | null
          id: string
          status: string
          teacher_id: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          status?: string
          teacher_id: string
          topic: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          status?: string
          teacher_id?: string
          topic?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_class: { Args: { c: string }; Returns: boolean }
      can_access_session: { Args: { s: string }; Returns: boolean }
      has_role: {
        Args: { r: Database["public"]["Enums"]["app_role"]; u: string }
        Returns: boolean
      }
      is_first_owner_setup: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
    }
    Enums: {
      app_role: "owner" | "principal" | "teacher"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["owner", "principal", "teacher"],
    },
  },
} as const
