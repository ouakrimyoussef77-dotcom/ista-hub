"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { attendanceService } from "@/services/attendanceService";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

export function useAttendanceList(params?: {
  studentId?: string;
  date?: string;
  status?: string;
}) {
  const supabase = createClient();
  return useQuery({
    queryKey: queryKeys.attendance.list(params ?? {}),
    queryFn: async () => {
      let q = supabase
        .from("attendance")
        .select("*, profiles:student_id(*)")
        .order("session_date", { ascending: false });

      if (params?.studentId) q = q.eq("student_id", params.studentId);
      if (params?.date) q = q.eq("session_date", params.date);
      if (params?.status) q = q.eq("status", params.status);

      const { data, error } = await q;
      if (error) throw error;
      return data || [];
    },
    staleTime: 30_000,
  });
}

export function useMarkAttendance() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (record: Parameters<typeof attendanceService.markAttendance>[1]) =>
      attendanceService.markAttendance(supabase, record),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.attendance.all });
      toast.success("Statut d'absence enregistré avec succès.");
    },
    onError: (err: Error) => {
      toast.error("Erreur de sauvegarde: " + (err.message || err));
    },
  });
}
