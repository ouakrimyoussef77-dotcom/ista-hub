-- ============================================================================
-- Missing Performance Indexes
-- Adds indexes to support recent activity queries and sorting in profiles
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_events_created_at ON public.events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_clubs_created_at ON public.clubs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON public.registrations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_grades_created_at ON public.grades(created_at DESC);
