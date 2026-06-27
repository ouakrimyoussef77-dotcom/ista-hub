export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string; // UUID references auth.users.id
          full_name: string | null;
          email: string;
          city: string | null;
          center: string | null;
          specialization: string | null;
          bio: string | null;
          avatar_url: string | null;
          role: string; // admin, trainer, student, club_leader
          created_at: string;
          department: string | null;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email: string;
          city?: string | null;
          center?: string | null;
          specialization?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          role?: string;
          created_at?: string;
          department?: string | null;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          email?: string;
          city?: string | null;
          center?: string | null;
          specialization?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          role?: string;
          created_at?: string;
          department?: string | null;
        };
      };
      clubs: {
        Row: {
          id: number;
          name: string;
          description: string | null;
          logo_url: string | null;
          created_at: string;
          created_by: string | null;
        };
        Insert: {
          id?: number;
          name: string;
          description?: string | null;
          logo_url?: string | null;
          created_at?: string;
          created_by?: string | null;
        };
        Update: {
          id?: number;
          name?: string;
          description?: string | null;
          logo_url?: string | null;
          created_at?: string;
          created_by?: string | null;
        };
      };
      club_members: {
        Row: {
          id: number;
          club_id: number;
          joined_at: string;
          user_id: string; // UUID references profiles.id
        };
        Insert: {
          id?: number;
          club_id: number;
          joined_at?: string;
          user_id: string;
        };
        Update: {
          id?: number;
          club_id?: number;
          joined_at?: string;
          user_id?: string;
        };
      };
      events: {
        Row: {
          id: number;
          title: string;
          description: string | null;
          location: string | null;
          image_url: string | null;
          event_date: string;
          created_by: string | null; // UUID references profiles.id
          created_at: string;
          category: string | null;
        };
        Insert: {
          id?: number;
          title: string;
          description?: string | null;
          location?: string | null;
          image_url?: string | null;
          event_date: string;
          created_by?: string | null;
          created_at?: string;
          category?: string | null;
        };
        Update: {
          id?: number;
          title?: string;
          description?: string | null;
          location?: string | null;
          image_url?: string | null;
          event_date?: string;
          created_by?: string | null;
          created_at?: string;
          category?: string | null;
        };
      };
      notifications: {
        Row: {
          id: number;
          title: string;
          is_read: boolean;
          created_at: string;
          user_id: string; // UUID references profiles.id
        };
        Insert: {
          id?: number;
          title: string;
          is_read?: boolean;
          created_at?: string;
          user_id: string;
        };
        Update: {
          id?: number;
          title?: string;
          is_read?: boolean;
          created_at?: string;
          user_id?: string;
        };
      };
      opportunities: {
        Row: {
          id: number;
          title: string;
          description: string | null;
          type: string; // internship, scholarship, job
          company: string | null;
          location: string | null;
          apply_url: string | null;
          created_at: string;
          status: string | null;
          deadline: string | null;
        };
        Insert: {
          id?: number;
          title: string;
          description?: string | null;
          type: string;
          company?: string | null;
          location?: string | null;
          apply_url?: string | null;
          created_at?: string;
          status?: string | null;
          deadline?: string | null;
        };
        Update: {
          id?: number;
          title?: string;
          description?: string | null;
          type?: string;
          company?: string | null;
          location?: string | null;
          apply_url?: string | null;
          created_at?: string;
          status?: string | null;
          deadline?: string | null;
        };
      };
      registrations: {
        Row: {
          id: number;
          event_id: number;
          status: string; // pending, approved, rejected
          created_at: string;
          user_id: string; // UUID references profiles.id
        };
        Insert: {
          id?: number;
          event_id: number;
          status?: string;
          created_at?: string;
          user_id: string;
        };
        Update: {
          id?: number;
          event_id?: number;
          status?: string;
          created_at?: string;
          user_id?: string;
        };
      };
      resources: {
        Row: {
          id: number;
          title: string;
          description: string | null;
          category: string | null;
          file_url: string | null;
          uploaded_by: string | null; // UUID references profiles.id
          created_at: string;
        };
        Insert: {
          id?: number;
          title: string;
          description?: string | null;
          category?: string | null;
          file_url?: string | null;
          uploaded_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          title?: string;
          description?: string | null;
          category?: string | null;
          file_url?: string | null;
          uploaded_by?: string | null;
          created_at?: string;
        };
      };
      attendance: {
        Row: {
          id: string;
          student_id: string;
          session_date: string;
          status: "Present" | "Absent" | "Late" | "Excused";
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          session_date: string;
          status: "Present" | "Absent" | "Late" | "Excused";
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          session_date?: string;
          status?: "Present" | "Absent" | "Late" | "Excused";
          notes?: string | null;
          created_at?: string;
        };
      };
      schedules: {
        Row: {
          id: string;
          centre: string;
          filiere: string;
          group_name: string;
          module: string;
          trainer_id: string;
          room: string;
          day: string;
          start_time: string;
          end_time: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          centre: string;
          filiere: string;
          group_name: string;
          module: string;
          trainer_id: string;
          room: string;
          day: string;
          start_time: string;
          end_time: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          centre?: string;
          filiere?: string;
          group_name?: string;
          module?: string;
          trainer_id?: string;
          room?: string;
          day?: string;
          start_time?: string;
          end_time?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      grades: {
        Row: {
          id: string;
          student_id: string;
          module: string;
          cc1: number;
          cc2: number;
          exam: number;
          average: number;
          remark: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          module: string;
          cc1: number;
          cc2: number;
          exam: number;
          average?: number;
          remark?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          module?: string;
          cc1?: number;
          cc2?: number;
          exam?: number;
          average?: number;
          remark?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      conversations: {
        Row: {
          id: string;
          title: string | null;
          is_group: boolean;
          club_id: number | null;
          created_by: string;
          created_at: string;
          updated_at: string;
          last_message_at: string | null;
        };
        Insert: {
          id?: string;
          title?: string | null;
          is_group?: boolean;
          club_id?: number | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
          last_message_at?: string | null;
        };
        Update: {
          id?: string;
          title?: string | null;
          is_group?: boolean;
          club_id?: number | null;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
          last_message_at?: string | null;
        };
      };
      conversation_members: {
        Row: {
          id: string;
          conversation_id: string;
          user_id: string;
          joined_at: string;
          last_read_at: string;
          is_admin: boolean;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          user_id: string;
          joined_at?: string;
          last_read_at?: string;
          is_admin?: boolean;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          user_id?: string;
          joined_at?: string;
          last_read_at?: string;
          is_admin?: boolean;
        };
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          reply_to: string | null;
          created_at: string;
          edited_at: string | null;
          is_deleted: boolean;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender_id: string;
          content: string;
          reply_to?: string | null;
          created_at?: string;
          edited_at?: string | null;
          is_deleted?: boolean;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          sender_id?: string;
          content?: string;
          reply_to?: string | null;
          created_at?: string;
          edited_at?: string | null;
          is_deleted?: boolean;
        };
      };
      message_reads: {
        Row: {
          id: string;
          message_id: string;
          user_id: string;
          read_at: string;
        };
        Insert: {
          id?: string;
          message_id: string;
          user_id: string;
          read_at?: string;
        };
        Update: {
          id?: string;
          message_id?: string;
          user_id?: string;
          read_at?: string;
        };
      };
      attachments: {
        Row: {
          id: string;
          message_id: string;
          file_name: string;
          file_size: number;
          file_type: string;
          file_url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          message_id: string;
          file_name: string;
          file_size: number;
          file_type: string;
          file_url: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          message_id?: string;
          file_name?: string;
          file_size?: number;
          file_type?: string;
          file_url?: string;
          created_at?: string;
        };
      };
      ai_conversations: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          created_at: string;
          updated_at: string;
          is_archived: boolean;
        };
        Insert: {
          id?: string;
          user_id: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
          is_archived?: boolean;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
          is_archived?: boolean;
        };
      };
      ai_messages: {
        Row: {
          id: string;
          conversation_id: string;
          role: string;
          content: string;
          tool_calls: unknown;
          tool_call_id: string | null;
          token_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          role: string;
          content: string;
          tool_calls?: unknown;
          tool_call_id?: string | null;
          token_count?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          role?: string;
          content?: string;
          tool_calls?: unknown;
          tool_call_id?: string | null;
          token_count?: number;
          created_at?: string;
        };
      };
      ai_usage_logs: {
        Row: {
          id: string;
          user_id: string;
          conversation_id: string | null;
          model: string;
          prompt_tokens: number;
          completion_tokens: number;
          total_tokens: number;
          duration_ms: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          conversation_id?: string | null;
          model?: string;
          prompt_tokens?: number;
          completion_tokens?: number;
          total_tokens?: number;
          duration_ms?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          conversation_id?: string | null;
          model?: string;
          prompt_tokens?: number;
          completion_tokens?: number;
          total_tokens?: number;
          duration_ms?: number;
          created_at?: string;
        };
      };
    };
  };
}

export type TableRow<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type TableInsert<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Insert"];
export type TableUpdate<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];
