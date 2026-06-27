"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/services/profilesService";
import { toast } from "sonner";
import { logger } from "@/lib/logger";

import type { User } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  signOut: async () => {},
  refreshSession: async () => {},
});

const SESSION_REFRESH_INTERVAL = 10 * 60 * 1000;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [supabase] = useState(() => createClient());
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const refreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastLoadedUserIdRef = useRef<string | null>(null);

  const loadProfile = useCallback(async (userId: string) => {
    if (lastLoadedUserIdRef.current === userId) {
      return;
    }
    lastLoadedUserIdRef.current = userId;

    try {
      const { data, error } = (await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle()) as { data: any; error: any };
      if (!error && data) {
        if (data.department === "Suspended") {
          toast.error("Votre compte a été suspendu par l'administration.");
          await supabase.auth.signOut();
          setUser(null);
          setProfile(null);
          window.location.href = "/login?suspended=true";
          return;
        }
        setProfile(data);
      }
    } catch (err) {
      logger.error("Failed to load profile:", err);
    }
  }, [supabase]);

  const refreshSession = useCallback(async () => {
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession) {
        return;
      }

      const { data: { session }, error } = await supabase.auth.refreshSession();
      if (error) {
        logger.warn("Session refresh failed:", error.message);
        return;
      }
        if (session) {
          setUser(session.user);
          await loadProfile(session.user.id);
          supabase.realtime.setAuth(session.access_token);
        }
    } catch (err) {
      logger.error("Session refresh error:", err);
    }
  }, [supabase, loadProfile]);

  useEffect(() => {
    let active = true;

    async function getInitialSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!active) return;
      if (session) {
        setUser(session.user);
        await loadProfile(session.user.id);
        supabase.realtime.setAuth(session.access_token);
      }
      } catch (err) {
        logger.error("Failed to load initial session:", err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    getInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!active) return;

        if (event === "SIGNED_OUT") {
          lastLoadedUserIdRef.current = null;
          setUser(null);
          setProfile(null);
          setLoading(false);
          return;
        }

        if (session) {
          setUser(session.user);
          await loadProfile(session.user.id);
          supabase.realtime.setAuth(session.access_token);
        } else {
          lastLoadedUserIdRef.current = null;
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      }
    );

    refreshIntervalRef.current = setInterval(() => {
      if (active) {
        refreshSession();
      }
    }, SESSION_REFRESH_INTERVAL);

    return () => {
      active = false;
      subscription.unsubscribe();
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [supabase, loadProfile, refreshSession]);

  const handleSignOut = useCallback(async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }, [supabase]);


  const value = React.useMemo(() => ({
    user,
    profile,
    loading,
    signOut: handleSignOut,
    refreshSession,
  }), [user, profile, loading, handleSignOut, refreshSession]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export default AuthProvider;
