-- Performance indexes for schedules table
-- These indexes accelerate filter queries used by the schedules page

CREATE INDEX IF NOT EXISTS idx_schedules_centre ON public.schedules(centre);
CREATE INDEX IF NOT EXISTS idx_schedules_filiere ON public.schedules(filiere);
CREATE INDEX IF NOT EXISTS idx_schedules_group_name ON public.schedules(group_name);
CREATE INDEX IF NOT EXISTS idx_schedules_trainer_id ON public.schedules(trainer_id);
CREATE INDEX IF NOT EXISTS idx_schedules_day ON public.schedules(day);
CREATE INDEX IF NOT EXISTS idx_schedules_day_centre ON public.schedules(day, centre);
