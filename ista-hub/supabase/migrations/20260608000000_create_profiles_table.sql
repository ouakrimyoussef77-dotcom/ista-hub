-- Create profiles table (foundation table referenced by all other tables)
CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name text,
    email text NOT NULL,
    city text,
    center text,
    specialization text,
    bio text,
    avatar_url text,
    role text NOT NULL DEFAULT 'student' CHECK (role IN ('admin', 'trainer', 'student')),
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    department text DEFAULT 'Active'
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Allow full access to own profile"
    ON public.profiles FOR ALL
    TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

CREATE POLICY "Allow read access to authenticated users"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Allow write access to admin users"
    ON public.profiles FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_center ON public.profiles(center);
CREATE INDEX IF NOT EXISTS idx_profiles_department ON public.profiles(department);
