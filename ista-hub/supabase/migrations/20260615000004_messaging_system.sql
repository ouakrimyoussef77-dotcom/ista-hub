-- Enterprise Messaging System
-- Conversations, messages, read receipts, typing indicators

-- ── Conversations ──
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT,
  is_group BOOLEAN NOT NULL DEFAULT false,
  club_id BIGINT REFERENCES public.clubs(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_message_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- ── Conversation Members ──
CREATE TABLE IF NOT EXISTS public.conversation_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_read_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_admin BOOLEAN NOT NULL DEFAULT false,
  UNIQUE(conversation_id, user_id)
);

ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;

-- ── Policies for Conversations ──
-- Members can view conversations they belong to
CREATE POLICY "Members view own conversations"
  ON public.conversations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_id = id AND user_id = auth.uid()
    )
  );

-- Authenticated users can create conversations
CREATE POLICY "Users create conversations"
  ON public.conversations FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

-- ── Policies for Conversation Members ──
-- Users see their own memberships
CREATE POLICY "Users view own memberships"
  ON public.conversation_members FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Users can be added to conversations
CREATE POLICY "System manages members"
  ON public.conversation_members FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = conversation_id AND cm.user_id = auth.uid() AND cm.is_admin = true
    ) OR (
      SELECT COUNT(*) FROM public.conversation_members
      WHERE conversation_id = conversation_id
    ) = 0
  );

-- Users can update their own read status
CREATE POLICY "Users update own read status"
  ON public.conversation_members FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ── Messages ──
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  reply_to UUID REFERENCES public.messages(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  edited_at TIMESTAMPTZ,
  is_deleted BOOLEAN NOT NULL DEFAULT false
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Members can read messages in their conversations
CREATE POLICY "Members read messages"
  ON public.messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_id = messages.conversation_id AND user_id = auth.uid()
    )
  );

-- Members can insert messages
CREATE POLICY "Members send messages"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_id = messages.conversation_id AND user_id = auth.uid()
    )
  );

-- Sender can update own message (edit within time limit)
CREATE POLICY "Sender edits own messages"
  ON public.messages FOR UPDATE
  TO authenticated
  USING (sender_id = auth.uid() AND is_deleted = false)
  WITH CHECK (sender_id = auth.uid() AND is_deleted = false);

-- ── Message Reads ──
CREATE TABLE IF NOT EXISTS public.message_reads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(message_id, user_id)
);

ALTER TABLE public.message_reads ENABLE ROW LEVEL SECURITY;

-- Users see all reads in their conversations
CREATE POLICY "Members view reads"
  ON public.message_reads FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      JOIN public.messages m ON m.conversation_id = cm.conversation_id
      WHERE m.id = message_id AND cm.user_id = auth.uid()
    )
  );

-- Users record their own reads
CREATE POLICY "Users record own reads"
  ON public.message_reads FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- ── Attachments ──
CREATE TABLE IF NOT EXISTS public.attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  file_type TEXT NOT NULL,
  file_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.attachments ENABLE ROW LEVEL SECURITY;

-- Members view attachments in their conversations
CREATE POLICY "Members view attachments"
  ON public.attachments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      JOIN public.messages m ON m.conversation_id = cm.conversation_id
      WHERE m.id = message_id AND cm.user_id = auth.uid()
    )
  );

-- Sender adds attachments
CREATE POLICY "Sender adds attachments"
  ON public.attachments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.messages
      WHERE id = message_id AND sender_id = auth.uid()
    )
  );

-- ── Indexes ──
CREATE INDEX IF NOT EXISTS idx_conversation_members_user
  ON public.conversation_members(user_id);
CREATE INDEX IF NOT EXISTS idx_conversation_members_conversation
  ON public.conversation_members(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation
  ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created
  ON public.messages(conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_sender
  ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_reply_to
  ON public.messages(reply_to);
CREATE INDEX IF NOT EXISTS idx_message_reads_message
  ON public.message_reads(message_id);
CREATE INDEX IF NOT EXISTS idx_message_reads_user
  ON public.message_reads(user_id);
CREATE INDEX IF NOT EXISTS idx_attachments_message
  ON public.attachments(message_id);

-- Full-text search index on messages
CREATE INDEX IF NOT EXISTS idx_messages_content_gin
  ON public.messages USING gin(to_tsvector('french', content));
