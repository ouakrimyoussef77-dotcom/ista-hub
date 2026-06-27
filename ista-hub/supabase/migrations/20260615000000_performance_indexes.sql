-- ============================================================================
-- Performance Optimization: Database Indexes
--
-- Adds missing indexes for query patterns used by the application.
-- All use IF NOT EXISTS so they are safe to re-run.
-- ============================================================================

-- profiles: indexes for search and filtering patterns
CREATE INDEX IF NOT EXISTS idx_profiles_full_name_trgm ON public.profiles USING gin (full_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_profiles_specialization ON public.profiles(specialization);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON public.profiles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_role_center ON public.profiles(role, center);

-- attendance: indexes for analytics and filtering
CREATE INDEX IF NOT EXISTS idx_attendance_student_date_status ON public.attendance(student_id, session_date, status);
CREATE INDEX IF NOT EXISTS idx_attendance_created_at ON public.attendance(created_at DESC);

-- schedules: indexes for filtering and joins
CREATE INDEX IF NOT EXISTS idx_schedules_module ON public.schedules(module);
CREATE INDEX IF NOT EXISTS idx_schedules_start_time ON public.schedules(start_time);
CREATE INDEX IF NOT EXISTS idx_schedules_centre_filiere ON public.schedules(centre, filiere);

-- grades: indexes for analytics and filtering
CREATE INDEX IF NOT EXISTS idx_grades_student_module ON public.grades(student_id, module);
CREATE INDEX IF NOT EXISTS idx_grades_created_at ON public.grades(created_at DESC);

-- events: indexes for listing and ordering
CREATE INDEX IF NOT EXISTS idx_events_created_at ON public.events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_event_date_category ON public.events(event_date, category);

-- clubs: indexes for search and listing
CREATE INDEX IF NOT EXISTS idx_clubs_name ON public.clubs(name);
CREATE INDEX IF NOT EXISTS idx_clubs_created_at ON public.clubs(created_at DESC);

-- club_members: composite index for membership checks
CREATE INDEX IF NOT EXISTS idx_club_members_club_user ON public.club_members(club_id, user_id);
CREATE INDEX IF NOT EXISTS idx_club_members_joined_at ON public.club_members(joined_at DESC);

-- notifications: indexes for user-facing queries
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read);

-- opportunities: indexes for filtering and search
CREATE INDEX IF NOT EXISTS idx_opportunities_created_at ON public.opportunities(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_opportunities_type_status ON public.opportunities(type, status);

-- registrations: indexes for event-user queries
CREATE INDEX IF NOT EXISTS idx_registrations_event_id ON public.registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_registrations_user_id ON public.registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_registrations_event_user ON public.registrations(event_id, user_id);

-- resources: indexes for search and listing
CREATE INDEX IF NOT EXISTS idx_resources_title ON public.resources(title);
CREATE INDEX IF NOT EXISTS idx_resources_created_at ON public.resources(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_resources_category_created ON public.resources(category, created_at DESC);
