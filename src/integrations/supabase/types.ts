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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_emails: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      judge_emails: {
        Row: {
          created_at: string
          email: string
          jury_only: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          jury_only?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          jury_only?: boolean
        }
        Relationships: []
      }
      judge_profiles: {
        Row: {
          created_at: string
          judge_id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          judge_id: string
          name: string
        }
        Update: {
          created_at?: string
          judge_id?: string
          name?: string
        }
        Relationships: []
      }
      jury_evaluations: {
        Row: {
          created_at: string
          feasibility_score: number
          final_score: number | null
          id: string
          judge_id: string
          judge_name: string
          justification: string | null
          lovable_score: number
          proposal_id: string
          team_name: string
          technology_score: number
          thematic_score: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feasibility_score: number
          final_score?: never
          id?: string
          judge_id: string
          judge_name: string
          justification?: string | null
          lovable_score: number
          proposal_id: string
          team_name: string
          technology_score: number
          thematic_score: number
        }
        Update: {
          created_at?: string
          feasibility_score?: number
          final_score?: never
          id?: string
          judge_id?: string
          judge_name?: string
          justification?: string | null
          lovable_score?: number
          proposal_id?: string
          team_name?: string
          technology_score?: number
          thematic_score?: number
        }
        Relationships: [
          {
            foreignKeyName: "jury_evaluations_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
        }
        Relationships: []
      }
      submissions: {
        Row: {
          created_at: string
          id: string
          leader_name: string
          lovable_link: string
          owner_id: string
          summary: string
          team_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          leader_name?: string
          lovable_link: string
          owner_id?: string
          summary: string
          team_name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          leader_name?: string
          lovable_link?: string
          owner_id?: string
          summary?: string
          team_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      team_history: {
        Row: {
          action: string
          created_at: string
          id: string
          members: NonNullable<Json>
          name: string
          owner_id: string
          removed_members: NonNullable<Json>
          team_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          members: NonNullable<Json>
          name: string
          owner_id: string
          removed_members?: NonNullable<Json>
          team_id: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          members?: NonNullable<Json>
          name?: string
          owner_id?: string
          removed_members?: NonNullable<Json>
          team_id?: string
        }
        Relationships: []
      }
      teams: {
        Row: {
          consent: boolean
          created_at: string
          id: string
          integrante_1_email_contato: string | null
          integrante_1_nome: string | null
          integrante_1_whatsapp: string | null
          integrante_2_email_contato: string | null
          integrante_2_nome: string | null
          integrante_2_whatsapp: string | null
          integrante_3_email_contato: string | null
          integrante_3_nome: string | null
          integrante_3_whatsapp: string | null
          integrante_4_email_contato: string | null
          integrante_4_nome: string | null
          integrante_4_whatsapp: string | null
          members: NonNullable<Json>
          name: string
          owner_id: string
          terms_accepted: boolean
          terms_accepted_at: string | null
          terms_accepted_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          created_at?: string
          id?: string
          integrante_1_email_contato?: never
          integrante_1_nome?: never
          integrante_1_whatsapp?: never
          integrante_2_email_contato?: never
          integrante_2_nome?: never
          integrante_2_whatsapp?: never
          integrante_3_email_contato?: never
          integrante_3_nome?: never
          integrante_3_whatsapp?: never
          integrante_4_email_contato?: never
          integrante_4_nome?: never
          integrante_4_whatsapp?: never
          members?: NonNullable<Json>
          name: string
          owner_id?: string
          terms_accepted?: boolean
          terms_accepted_at?: string | null
          terms_accepted_by?: string | null
          updated_at?: string
        }
        Update: {
          consent?: boolean
          created_at?: string
          id?: string
          integrante_1_email_contato?: never
          integrante_1_nome?: never
          integrante_1_whatsapp?: never
          integrante_2_email_contato?: never
          integrante_2_nome?: never
          integrante_2_whatsapp?: never
          integrante_3_email_contato?: never
          integrante_3_nome?: never
          integrante_3_whatsapp?: never
          integrante_4_email_contato?: never
          integrante_4_nome?: never
          integrante_4_whatsapp?: never
          members?: NonNullable<Json>
          name?: string
          owner_id?: string
          terms_accepted?: boolean
          terms_accepted_at?: string | null
          terms_accepted_by?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_judge: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_jury_only: { Args: Record<PropertyKey, never>; Returns: boolean }
      jury_proposals: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          lovable_link: string
          summary: string
          team_name: string
        }[]
      }
      register_judge_name: {
        Args: { p_name: string }
        Returns: {
          created_at: string
          judge_id: string
          name: string
        }
        SetofOptions: {
          from: "*"
          to: "judge_profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      removed_team_members: {
        Args: {
          current_members: Json
          previous_members: Json
          removed_at: string
          team_name: string
        }
        Returns: Json
      }
      save_jury_evaluation: {
        Args: {
          p_feasibility: number
          p_judge_name: string
          p_justification: string
          p_lovable: number
          p_proposal_id: string
          p_technology: number
          p_thematic: number
        }
        Returns: {
          created_at: string
          feasibility_score: number
          final_score: number | null
          id: string
          judge_id: string
          judge_name: string
          justification: string | null
          lovable_score: number
          proposal_id: string
          team_name: string
          technology_score: number
          thematic_score: number
        }
        SetofOptions: {
          from: "*"
          to: "jury_evaluations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
