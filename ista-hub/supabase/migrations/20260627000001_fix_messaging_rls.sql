-- ============================================================================
-- Fix Messaging RLS & DM Deduplication
-- ============================================================================

BEGIN;

-- ────────────────────────────────────────────────────────────────────────────
-- 1. Fix "Sender edits own messages" policy to allow soft-delete
--    The WITH CHECK clause was blocking is_deleted=true.
--    USING keeps is_deleted=false to prevent editing deleted messages.
--    WITH CHECK now only validates sender_id.
-- ────────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Sender edits own messages" ON public.messages;

CREATE POLICY "Sender edits own messages"
  ON public.messages FOR UPDATE
  TO authenticated
  USING (sender_id = auth.uid() AND is_deleted = false)
  WITH CHECK (sender_id = auth.uid());

-- ────────────────────────────────────────────────────────────────────────────
-- 2. RPC function to find a direct message conversation between two users
--    Uses SECURITY DEFINER to bypass RLS (needed since users can only query
--    their own conversation_members rows via RLS).
-- ────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.find_direct_conversation(user_a UUID, user_b UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    result JSONB;
BEGIN
    SELECT jsonb_build_object(
        'id', c.id,
        'title', c.title,
        'is_group', c.is_group,
        'club_id', c.club_id,
        'created_by', c.created_by,
        'created_at', c.created_at,
        'updated_at', c.updated_at,
        'last_message_at', c.last_message_at
    ) INTO result
    FROM public.conversations c
    WHERE c.is_group = false
      AND EXISTS (
          SELECT 1 FROM public.conversation_members cm
          WHERE cm.conversation_id = c.id AND cm.user_id = user_a
      )
      AND EXISTS (
          SELECT 1 FROM public.conversation_members cm
          WHERE cm.conversation_id = c.id AND cm.user_id = user_b
      )
    ORDER BY c.last_message_at DESC NULLS LAST
    LIMIT 1;

    RETURN result;
END;
$$;

-- ────────────────────────────────────────────────────────────────────────────
-- 3. Grant execute permission on the function
-- ────────────────────────────────────────────────────────────────────────────
GRANT EXECUTE ON FUNCTION public.find_direct_conversation TO authenticated;

COMMIT;
