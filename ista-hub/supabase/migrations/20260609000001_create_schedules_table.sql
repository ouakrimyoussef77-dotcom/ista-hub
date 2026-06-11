-- Create schedules table in public schema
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

-- Enable RLS
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;

-- Indexes for performance optimization
CREATE INDEX IF NOT EXISTS schedules_trainer_id_idx ON public.schedules(trainer_id);
CREATE INDEX IF NOT EXISTS schedules_group_name_idx ON public.schedules(group_name);
CREATE INDEX IF NOT EXISTS schedules_centre_idx ON public.schedules(centre);

-- RLS Policies
CREATE POLICY "Allow read access to authenticated users"
    ON public.schedules FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Allow write access to admin users"
    ON public.schedules FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );
