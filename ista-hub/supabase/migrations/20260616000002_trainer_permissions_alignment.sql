-- ============================================================================
-- SQL Migration: Trainer Permissions Alignment
-- Filename: 20260616000002_trainer_permissions_alignment.sql
-- ============================================================================

BEGIN;

-- ────────────────────────────────────────────────────────────────────────────
-- 1. RESOURCES POLICIES
-- ────────────────────────────────────────────────────────────────────────────

-- Drop old admin-only write policy
DROP POLICY IF EXISTS "Allow write access to admin users" ON public.resources;

-- Create new write policy allowing both admin and trainer roles
CREATE POLICY "Allow write access to admin and trainer users"
  ON public.resources
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'trainer')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'trainer')
    )
  );

-- ────────────────────────────────────────────────────────────────────────────
-- 2. OPPORTUNITIES POLICIES
-- ────────────────────────────────────────────────────────────────────────────

-- Drop old admin-only write policy
DROP POLICY IF EXISTS "Allow write access to admin users" ON public.opportunities;

-- Create new write policy allowing both admin and trainer roles
CREATE POLICY "Allow write access to admin and trainer users"
  ON public.opportunities
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'trainer')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'trainer')
    )
  );

-- ────────────────────────────────────────────────────────────────────────────
-- 3. REGISTRATIONS POLICIES
-- ────────────────────────────────────────────────────────────────────────────

-- Drop old admin-only write/management policy
DROP POLICY IF EXISTS "Allow write access to admin users" ON public.registrations;

-- Create new write/management policy allowing both admin and trainer roles
CREATE POLICY "Allow write access to admin and trainer users"
  ON public.registrations
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'trainer')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'trainer')
    )
  );

COMMIT;

-- ────────────────────────────────────────────────────────────────────────────
-- VERIFICATION QUERIES
-- ────────────────────────────────────────────────────────────────────────────
-- Execute these queries to verify that the policies have been correctly applied:
--
-- SELECT schemaname, tablename, policyname, cmd, roles
-- FROM pg_policies 
-- WHERE tablename IN ('resources', 'opportunities', 'registrations');
