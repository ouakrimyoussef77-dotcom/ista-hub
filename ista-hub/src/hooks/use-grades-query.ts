"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { gradesService } from "@/services/gradesService";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

export function useGradesList(params?: { studentId?: string; module?: string }) {
  const supabase = createClient();
  return useQuery({
    queryKey: queryKeys.grades.list(params ?? {}),
    queryFn: () => gradesService.list(supabase, params),
    staleTime: 30_000,
  });
}

export function useCreateGrade() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (grade: Parameters<typeof gradesService.create>[1]) =>
      gradesService.create(supabase, grade),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.grades.all });
      toast.success("Note enregistrée avec succès !");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Impossible d'enregistrer la note");
    },
  });
}

export function useUpdateGrade() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, grade }: { id: string; grade: Parameters<typeof gradesService.update>[2] }) =>
      gradesService.update(supabase, id, grade),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.grades.all });
      toast.success("Note mise à jour !");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Impossible de mettre à jour la note");
    },
  });
}

export function useDeleteGrade() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => gradesService.delete(supabase, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.grades.all });
      toast.success("Note supprimée.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Impossible de supprimer la note");
    },
  });
}
