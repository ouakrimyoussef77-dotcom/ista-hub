-- Create grades table in public schema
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

-- Enable RLS
ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;

-- Indexes for performance optimization
CREATE INDEX IF NOT EXISTS grades_student_id_idx ON public.grades(student_id);
CREATE INDEX IF NOT EXISTS grades_module_idx ON public.grades(module);

-- RLS Policies
CREATE POLICY "Allow read access to admin, trainers, or owner student"
    ON public.grades FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND (role IN ('admin', 'trainer') OR id = student_id)
        )
    );

CREATE POLICY "Allow write access to trainers and admins"
    ON public.grades FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'trainer')
        )
    );
