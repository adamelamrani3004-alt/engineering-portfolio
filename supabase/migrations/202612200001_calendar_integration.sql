CREATE TABLE IF NOT EXISTS public.calendar_sync_preferences (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL CHECK (provider IN ('google', 'outlook')),
    sync_mode TEXT NOT NULL DEFAULT 'two_way'
        CHECK (sync_mode IN ('two_way', 'student_to_external', 'external_to_student')),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, provider)
);

CREATE TABLE IF NOT EXISTS public.calendar_oauth_states (
    state_hash TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL CHECK (provider IN ('google', 'outlook')),
    redirect_uri TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS calendar_oauth_states_expires_at_idx
    ON public.calendar_oauth_states (expires_at);

CREATE TABLE IF NOT EXISTS public.calendar_provider_connections (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL CHECK (provider IN ('google', 'outlook')),
    provider_account_id TEXT,
    provider_email TEXT,
    access_token_ciphertext TEXT NOT NULL,
    refresh_token_ciphertext TEXT,
    token_expires_at TIMESTAMPTZ,
    granted_scopes TEXT[] NOT NULL DEFAULT '{}',
    connected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, provider)
);

CREATE TABLE IF NOT EXISTS public.calendar_event_sync_map (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL CHECK (provider IN ('google', 'outlook')),
    calendar_event_id UUID NOT NULL REFERENCES public.calendar_events(id) ON DELETE CASCADE,
    external_event_id TEXT NOT NULL,
    external_etag TEXT,
    external_updated_at TIMESTAMPTZ,
    last_synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, provider, calendar_event_id),
    UNIQUE (user_id, provider, external_event_id)
);

CREATE INDEX IF NOT EXISTS calendar_event_sync_map_lookup_idx
    ON public.calendar_event_sync_map (user_id, provider);

CREATE TABLE IF NOT EXISTS public.calendar_provider_sync_state (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL CHECK (provider IN ('google', 'outlook')),
    sync_cursor TEXT,
    last_successful_sync_at TIMESTAMPTZ,
    last_sync_error TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, provider)
);

ALTER TABLE public.calendar_sync_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_oauth_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_provider_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_event_sync_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_provider_sync_state ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
    public.calendar_sync_preferences,
    public.calendar_oauth_states,
    public.calendar_provider_connections,
    public.calendar_event_sync_map,
    public.calendar_provider_sync_state
FROM anon, authenticated;

GRANT ALL ON TABLE
    public.calendar_sync_preferences,
    public.calendar_oauth_states,
    public.calendar_provider_connections,
    public.calendar_event_sync_map,
    public.calendar_provider_sync_state
TO service_role;
