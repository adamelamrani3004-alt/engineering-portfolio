ALTER TABLE public.calendar_sync_preferences
ADD COLUMN IF NOT EXISTS export_categories JSONB NOT NULL
DEFAULT '{
  "personal": true,
  "timetable": true,
  "exams": true,
  "assignments": true,
  "study_sessions": true
}'::jsonb;

CREATE TABLE IF NOT EXISTS public.calendar_source_sync_map (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL CHECK (provider IN ('google', 'outlook')),
    source_type TEXT NOT NULL CHECK (
        source_type IN ('timetable', 'exam', 'assignment', 'study_session')
    ),
    source_key TEXT NOT NULL,
    external_event_id TEXT NOT NULL,
    external_etag TEXT,
    external_updated_at TIMESTAMPTZ,
    last_synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, provider, source_type, source_key),
    UNIQUE (user_id, provider, external_event_id)
);

CREATE INDEX IF NOT EXISTS calendar_source_sync_map_lookup_idx
    ON public.calendar_source_sync_map (user_id, provider, source_type);

ALTER TABLE public.calendar_source_sync_map ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.calendar_source_sync_map FROM anon, authenticated;
GRANT ALL ON TABLE public.calendar_source_sync_map TO service_role;
