"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { profilesService, Profile } from "@/services/profilesService";
import { queryKeys } from "@/lib/query-keys";

export function useProfilesList(params?: {
  role?: string;
  center?: string;
  specialization?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const supabase = createClient();
  return useQuery({
    queryKey: queryKeys.profiles.list(params ?? {}),
    queryFn: async () => {
      const { page = 1, pageSize = 10, ...filters } = params ?? {};
      let query = supabase
        .from("profiles")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false });

      if (filters.role) query = query.eq("role", filters.role);
      if (filters.center) query = query.eq("center", filters.center);
      if (filters.specialization) query = query.eq("specialization", filters.specialization);
      if (filters.search) query = query.or(`full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);

      const offset = (page - 1) * pageSize;
      const { data, error, count } = await query.range(offset, offset + pageSize - 1);
      if (error) throw error;
      return {
        data: (data || []) as Profile[],
        count: count || 0,
        totalPages: Math.ceil((count || 0) / pageSize),
      };
    },
    staleTime: 30_000,
  });
}

export function useProfileDetail(id: string) {
  const supabase = createClient();
  return useQuery({
    queryKey: queryKeys.profiles.detail(id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data as Profile | null;
    },
    enabled: !!id,
    staleTime: 60_000,
  });
}
