ALTER TABLE public.calendar_oauth_states
ADD COLUMN IF NOT EXISTS redirect_uri TEXT;
