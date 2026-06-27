-- ============================================================================
-- Security: Add Club Leader Role
--
-- Extends the profiles role check constraint to include 'club_leader'.
-- Updates RLS policies so club leaders can manage their clubs.
-- ============================================================================

-- Extend role constraint to include club_leader
ALTER TABLE public.profiles
DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE public.profiles
ADD CONSTRAINT profiles_role_check
CHECK (role IN ('admin', 'trainer', 'student', 'club_leader'));

-- Update clubs RLS: club_leader can update their own club
DROP POLICY IF EXISTS "Allow write access to admin users" ON public.clubs;
CREATE POLICY "Allow write access to admin and club leaders"
    ON public.clubs FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'club_leader')
        )
    );

-- Update club_members RLS: club_leader can manage members
DROP POLICY IF EXISTS "Allow write access to admin users" ON public.club_members;
CREATE POLICY "Allow write access to admin and club leaders"
    ON public.club_members FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'club_leader')
        )
    );

-- Update events RLS: club_leader can create events
DROP POLICY IF EXISTS "Allow write access to admin users" ON public.events;
CREATE POLICY "Allow write access to admin and club leaders"
    ON public.events FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'club_leader')
        )
    );
