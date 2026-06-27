"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { eventsService, Event } from "@/services/eventsService";
import { registrationsService } from "@/services/registrationsService";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "sonner";

export function useEventsList(params?: { search?: string; category?: string }) {
  const supabase = createClient();
  return useQuery({
    queryKey: queryKeys.events.list(params ?? {}),
    queryFn: () => eventsService.list(supabase, params),
    staleTime: 30_000,
  });
}

export function useCreateEvent() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (event: Parameters<typeof eventsService.create>[1]) =>
      eventsService.create(supabase, event),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      toast.success("Événement créé avec succès !");
    },
    onError: (err: Error) => {
      toast.error("Erreur de création: " + err.message);
    },
  });
}

export function useUpdateEvent() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, event }: { id: number; event: Parameters<typeof eventsService.update>[2] }) =>
      eventsService.update(supabase, id, event),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      toast.success("Événement mis à jour !");
    },
    onError: (err: Error) => {
      toast.error("Erreur de modification: " + err.message);
    },
  });
}

export function useDeleteEvent() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => eventsService.delete(supabase, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      toast.success("Événement supprimé.");
    },
    onError: (err: Error) => {
      toast.error("Erreur de suppression: " + err.message);
    },
  });
}

export function useRegisterForEvent() {
  const supabase = createClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (registration: Parameters<typeof registrationsService.create>[1]) =>
      registrationsService.create(supabase, registration),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      toast.success("Inscription enregistrée avec succès !");
    },
    onError: (err: Error) => {
      toast.error("Erreur d'inscription: " + err.message);
    },
  });
}
