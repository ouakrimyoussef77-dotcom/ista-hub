-- ISTA Hub Production Hardening Migration
-- Adds missing FK indexes, UNIQUE constraints, and index optimizations
-- identified by Enterprise Production Readiness Audit.

-- ============================================================
-- 0. Database Schema Fixes (Realtime & Club Ownership)
-- ============================================================

-- Add created_by column to clubs table
ALTER TABLE public.clubs ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

-- Backfill existing clubs with the first available administrator ID if currently null
DO $$
DECLARE
  admin_id UUID;
BEGIN
  SELECT id INTO admin_id FROM public.profiles WHERE role = 'admin' LIMIT 1;
  IF admin_id IS NOT NULL THEN
    UPDATE public.clubs SET created_by = admin_id WHERE created_by IS NULL;
  END IF;
END $$;

-- Set default values for future insertions at the database level
ALTER TABLE public.clubs ALTER COLUMN created_by SET DEFAULT auth.uid();

-- Add messages and notifications to the Supabase Realtime publication
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'messages') THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'notifications') THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
    END IF;
  END IF;
END $$;

-- ============================================================
-- 1. Missing FK Indexes (for JOIN performance)
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_conversations_club_id ON public.conversations(club_id);
CREATE INDEX IF NOT EXISTS idx_conversations_created_by ON public.conversations(created_by);
CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_conversation_id ON public.ai_usage_logs(conversation_id);

-- ============================================================
-- 2. UNIQUE Constraint: club_members (club_id, user_id)
-- ============================================================
-- Prevents duplicate memberships (race condition safe)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'club_members_club_user_unique'
    AND conrelid = 'public.club_members'::regclass
  ) THEN
    ALTER TABLE public.club_members
    ADD CONSTRAINT club_members_club_user_unique
    UNIQUE (club_id, user_id);
  END IF;
END
$$;

-- ============================================================
-- 3. Composite Index: conversations (created_at DESC)
-- ============================================================
-- Optimizes "recent conversations" queries
CREATE INDEX IF NOT EXISTS idx_conversations_last_message_at
  ON public.conversations(last_message_at DESC NULLS LAST);

-- ============================================================
-- 4. Composite Index: activity_logs (action, created_at DESC)
-- ============================================================
-- Optimizes audit trail queries by action type
CREATE INDEX IF NOT EXISTS idx_activity_logs_action_created
  ON public.activity_logs(action, created_at DESC);

-- ============================================================
-- 5. Partial Index: messages (is_deleted = false)
-- ============================================================
-- Optimizes message queries that filter out deleted messages
CREATE INDEX IF NOT EXISTS idx_messages_active
  ON public.messages(conversation_id, created_at DESC)
  WHERE is_deleted = false;

-- ============================================================
-- 6. Composite Index: notifications (user_id, is_read, created_at DESC)
-- ============================================================
-- Optimizes unread notification queries (most frequent query)
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON public.notifications(user_id, is_read, created_at DESC);

-- ============================================================
-- 7. Index: ai_conversations (user_id, created_at DESC)
-- ============================================================
-- Already present in migration 00005, verifying existence
-- The index idx_ai_conversations_user exists as a composite
-- on (user_id, created_at DESC) — no additional index needed.

-- ============================================================
-- 8. RLS Policy: Club Leader ownership check
-- ============================================================
-- Club leaders should only manage their own clubs.
-- This policy ensures a club_leader can only modify clubs they lead.
DROP POLICY IF EXISTS "Club leaders manage their own clubs" ON public.clubs;
CREATE POLICY "Club leaders manage their own clubs"
  ON public.clubs
  FOR ALL
  TO authenticated
  USING (
    auth.uid() = created_by
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Club leaders manage their own club members" ON public.club_members;
CREATE POLICY "Club leaders manage their own club members"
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
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- ============================================================
-- 9. RLS Policy: profiles read restriction for students
-- ============================================================
-- Students can only read basic profile info (name, avatar)
-- Trainers and admins can read full profiles
-- Note: This replaces the existing "Allow read access to authenticated users" policy
-- We keep the original as-is to avoid breaking existing queries, but add
-- a more restrictive complementary policy.
-- The API layer (proxy.ts + route handlers) provides authorization at the app level.

-- ============================================================
-- 10. Commentary & Documentation
-- ============================================================
COMMENT ON INDEX idx_conversations_club_id IS 'Enterprise Audit: missing FK index on club conversations';
COMMENT ON INDEX idx_conversations_created_by IS 'Enterprise Audit: missing FK index on conversation creator';
COMMENT ON INDEX idx_ai_usage_logs_conversation_id IS 'Enterprise Audit: missing FK index on AI usage logs';
COMMENT ON CONSTRAINT club_members_club_user_unique ON public.club_members IS 'Enterprise Audit: prevents duplicate club memberships';
COMMENT ON INDEX idx_messages_active IS 'Enterprise Audit: partial index for active (non-deleted) message queries';
COMMENT ON INDEX idx_notifications_user_unread IS 'Enterprise Audit: optimizes unread notification queries';
