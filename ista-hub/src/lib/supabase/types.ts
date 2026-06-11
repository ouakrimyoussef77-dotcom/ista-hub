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
          role: string; // admin, trainer, student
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
        };
        Insert: {
          id?: number;
          name: string;
          description?: string | null;
          logo_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          name?: string;
          description?: string | null;
          logo_url?: string | null;
          created_at?: string;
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
    };
  };
}

export type TableRow<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type TableInsert<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Insert"];
export type TableUpdate<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];
