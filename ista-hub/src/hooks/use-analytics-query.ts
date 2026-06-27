"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { getAnalyticsData, getAdminInsights } from "@/services/analyticsService";
import { queryKeys } from "@/lib/query-keys";

export function useDashboardAnalytics(userId: string, role: string) {
  const supabase = createClient();
  return useQuery({
    queryKey: queryKeys.analytics.dashboard(userId, role),
    queryFn: () => getAnalyticsData(supabase, userId, role),
    staleTime: 60_000,
    retry: 1,
  });
}

export function useAdminInsights() {
  const supabase = createClient();
  return useQuery({
    queryKey: queryKeys.analytics.insights(),
    queryFn: () => getAdminInsights(supabase),
    staleTime: 60_000,
    retry: 1,
  });
}
