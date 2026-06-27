-- ============================================================================
-- Performance Audit Optimization: Extra Database Indexes
--
-- Adds targeted indexes to eliminate potential full-table scans.
-- ============================================================================

-- opportunities: index on deadline to speed up upcoming deadlines query
CREATE INDEX IF NOT EXISTS idx_opportunities_deadline ON public.opportunities(deadline) WHERE deadline IS NOT NULL;

-- attendance: index on session_date to speed up general/admin attendance queries
CREATE INDEX IF NOT EXISTS idx_attendance_session_date ON public.attendance(session_date);
