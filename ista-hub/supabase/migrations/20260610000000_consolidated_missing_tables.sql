-- ============================================================================
-- Consolidated Migration: Create missing tables (attendance, schedules, grades)
-- 
-- Safe to run multiple times:
--   - CREATE TABLE IF NOT EXISTS
--   - CREATE INDEX IF NOT EXISTS
--   - DROP POLICY IF EXISTS before CREATE POLICY
--   - ALTER TABLE ... ENABLE ROW LEVEL SECURITY is idempotent
-- ============================================================================

-- ────────────────────────────────────────────────────────────────────────────
-- 1. attendance
-- ────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.attendance (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    session_date date NOT NULL DEFAULT CURRENT_DATE,
    status text NOT NULL CHECK (status IN ('Present', 'Absent', 'Late', 'Excused')),
    notes text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON public.attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_session_date ON public.attendance(session_date);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON public.attendance(status);
CREATE INDEX IF NOT EXISTS idx_attendance_student_date ON public.attendance(student_id, session_date);

DROP POLICY IF EXISTS "Allow read access to authenticated users" ON public.attendance;
CREATE POLICY "Allow read access to authenticated users"
    ON public.attendance FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND (role IN ('admin', 'trainer') OR id = student_id)
        )
    );

DROP POLICY IF EXISTS "Allow write access to trainers and admins" ON public.attendance;
CREATE POLICY "Allow write access to trainers and admins"
    ON public.attendance FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'trainer')
        )
    );

-- ────────────────────────────────────────────────────────────────────────────
-- 2. schedules
-- ────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.schedules (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    centre text NOT NULL,
    filiere text NOT NULL,
    group_name text NOT NULL,
    module text NOT NULL,
    trainer_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    room text NOT NULL,
    day text NOT NULL,
    start_time text NOT NULL,
    end_time text NOT NULL,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS schedules_trainer_id_idx ON public.schedules(trainer_id);
CREATE INDEX IF NOT EXISTS schedules_group_name_idx ON public.schedules(group_name);
CREATE INDEX IF NOT EXISTS schedules_centre_idx ON public.schedules(centre);
CREATE INDEX IF NOT EXISTS idx_schedules_filiere ON public.schedules(filiere);
CREATE INDEX IF NOT EXISTS idx_schedules_day ON public.schedules(day);
CREATE INDEX IF NOT EXISTS idx_schedules_day_centre ON public.schedules(day, centre);

DROP POLICY IF EXISTS "Allow read access to authenticated users" ON public.schedules;
CREATE POLICY "Allow read access to authenticated users"
    ON public.schedules FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow write access to admin users" ON public.schedules;
CREATE POLICY "Allow write access to admin users"
    ON public.schedules FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ────────────────────────────────────────────────────────────────────────────
-- 3. grades
-- ────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.grades (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    module text NOT NULL,
    cc1 numeric(4,2) NOT NULL CHECK (cc1 >= 0 AND cc1 <= 20),
    cc2 numeric(4,2) NOT NULL CHECK (cc2 >= 0 AND cc2 <= 20),
    exam numeric(4,2) NOT NULL CHECK (exam >= 0 AND exam <= 20),
    average numeric(5,2) GENERATED ALWAYS AS ((cc1 + cc2 + exam) / 3.0) STORED,
    remark text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS grades_student_id_idx ON public.grades(student_id);
CREATE INDEX IF NOT EXISTS grades_module_idx ON public.grades(module);

DROP POLICY IF EXISTS "Allow read access to admin, trainers, or owner student" ON public.grades;
CREATE POLICY "Allow read access to admin, trainers, or owner student"
    ON public.grades FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND (role IN ('admin', 'trainer') OR id = student_id)
        )
    );

DROP POLICY IF EXISTS "Allow write access to trainers and admins" ON public.grades;
CREATE POLICY "Allow write access to trainers and admins"
    ON public.grades FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'trainer')
        )
    );
