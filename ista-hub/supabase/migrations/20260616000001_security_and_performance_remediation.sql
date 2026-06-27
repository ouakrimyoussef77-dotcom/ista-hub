-- ============================================================================
-- SQL Migration: Security & Performance Remediation
-- Filename: 20260616000001_security_and_performance_remediation.sql
-- ============================================================================

BEGIN;

-- ────────────────────────────────────────────────────────────────────────────
-- 1. CLEANUP LEGACY PERMISSIVE POLICIES
-- ────────────────────────────────────────────────────────────────────────────

-- Drop legacy wide write access rules on clubs
DROP POLICY IF EXISTS "Allow write access to admin and club leaders" ON public.clubs;
DROP POLICY IF EXISTS "Allow write access to admin users" ON public.clubs;
DROP POLICY IF EXISTS "Club leaders manage their own clubs" ON public.clubs;

-- Drop legacy wide write access rules on club members
DROP POLICY IF EXISTS "Allow write access to admin and club leaders" ON public.club_members;
DROP POLICY IF EXISTS "Allow write access to admin users" ON public.club_members;
DROP POLICY IF EXISTS "Club leaders manage their own club members" ON public.club_members;

-- Drop legacy wide write access rules on events
DROP POLICY IF EXISTS "Allow write access to admin and club leaders" ON public.events;
DROP POLICY IF EXISTS "Allow write access to admin users" ON public.events;
DROP POLICY IF EXISTS "Club leaders manage their own events" ON public.events;

-- ────────────────────────────────────────────────────────────────────────────
-- 2. CREATE OWNERSHIP-BASED RLS POLICIES WITH ADMIN BYPASS
-- ────────────────────────────────────────────────────────────────────────────

-- Clubs: Admin has full access, Club Leader can manage own clubs, Students can read
CREATE POLICY "Clubs write access rule"
  ON public.clubs
  FOR ALL
  TO authenticated
  USING (
    auth.uid() = created_by
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    auth.uid() = created_by
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Club Members: Admin has full access, Club Leader can manage members for their own clubs
CREATE POLICY "Club members write access rule"
  ON public.club_members
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.clubs
      WHERE clubs.id = club_members.club_id
      AND clubs.created_by = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.clubs
      WHERE clubs.id = club_members.club_id
      AND clubs.created_by = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Events: Admin has full access, Club Leaders can manage events they created
CREATE POLICY "Events write access rule"
  ON public.events
  FOR ALL
  TO authenticated
  USING (
    auth.uid() = created_by
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    auth.uid() = created_by
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ────────────────────────────────────────────────────────────────────────────
-- 3. PROFILES DATA EXPOSURE REMEDIATION
-- ────────────────────────────────────────────────────────────────────────────

-- Drop legacy open read policies on profiles
DROP POLICY IF EXISTS "Allow read access to authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "Allow read access to admin, trainers, or owner student" ON public.profiles;

-- Restrict full profile SELECT queries to the owner, admins, and trainers
CREATE POLICY "Profiles select access rule"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'trainer')
    )
  );

-- Create secure view for public student queries
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT 
  id, 
  full_name, 
  avatar_url, 
  role, 
  specialization, 
  center, 
  department, 
  created_at
FROM public.profiles;

-- Grant select permission on the view to authenticated users
GRANT SELECT ON public.public_profiles TO authenticated;

-- ────────────────────────────────────────────────────────────────────────────
-- 4. CLEANUP DUPLICATE INDEXES
-- ────────────────────────────────────────────────────────────────────────────
DROP INDEX IF EXISTS public.schedules_centre_idx;
DROP INDEX IF EXISTS public.schedules_group_name_idx;
DROP INDEX IF EXISTS public.schedules_trainer_id_idx;

-- ────────────────────────────────────────────────────────────────────────────
-- 5. PERFORMANCE STORED PROCEDURES (RPC)
-- ────────────────────────────────────────────────────────────────────────────

-- RPC to retrieve all conversations for a user in a single database roundtrip
CREATE OR REPLACE FUNCTION public.get_user_conversations_v2(user_uuid UUID)
RETURNS JSONB AS $$
DECLARE
    result JSONB;
BEGIN
    SELECT jsonb_agg(conv_data) INTO result
    FROM (
        SELECT 
            c.id,
            c.title,
            c.is_group,
            c.club_id,
            c.created_by,
            c.created_at,
            c.updated_at,
            c.last_message_at,
            (
                SELECT COALESCE(jsonb_agg(jsonb_build_object(
                    'user_id', cm.user_id,
                    'last_read_at', cm.last_read_at,
                    'is_admin', cm.is_admin
                )), '[]'::jsonb)
                FROM public.conversation_members cm
                WHERE cm.conversation_id = c.id
            ) as members,
            (
                SELECT jsonb_build_object(
                    'id', m.id,
                    'content', m.content,
                    'created_at', m.created_at,
                    'sender_id', m.sender_id
                )
                FROM public.messages m
                WHERE m.conversation_id = c.id AND m.is_deleted = false
                ORDER BY m.created_at DESC
                LIMIT 1
            ) as last_message,
            (
                SELECT COUNT(*)::INTEGER
                FROM public.messages m
                WHERE m.conversation_id = c.id
                  AND m.created_at > COALESCE(
                      (SELECT last_read_at 
                       FROM public.conversation_members 
                       WHERE conversation_id = c.id AND user_id = user_uuid), 
                      c.created_at
                  )
            ) as unread_count,
            (
                SELECT jsonb_build_object(
                    'id', p.id,
                    'full_name', p.full_name,
                    'avatar_url', p.avatar_url,
                    'role', p.role
                )
                FROM public.conversation_members cm
                JOIN public.profiles p ON p.id = cm.user_id
                WHERE cm.conversation_id = c.id AND cm.user_id != user_uuid
                LIMIT 1
            ) as other_member
        FROM public.conversations c
        WHERE EXISTS (
            SELECT 1 FROM public.conversation_members cm
            WHERE cm.conversation_id = c.id AND cm.user_id = user_uuid
        )
        ORDER BY c.last_message_at DESC NULLS LAST
    ) conv_data;
    
    RETURN COALESCE(result, '[]'::jsonb);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RPC to aggregate total unread message counts for a user in a single database query
CREATE OR REPLACE FUNCTION public.get_unread_message_count(user_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
    unread_count INTEGER;
BEGIN
    SELECT COUNT(*)::INTEGER INTO unread_count
    FROM public.messages m
    JOIN public.conversation_members cm ON cm.conversation_id = m.conversation_id
    WHERE cm.user_id = user_uuid
      AND m.created_at > cm.last_read_at
      AND m.is_deleted = false;
    RETURN unread_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMIT;
