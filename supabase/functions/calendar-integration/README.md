# Student Hub calendar integration

This folder contains the Supabase Edge Function source for Google Calendar and Microsoft Outlook authorization.

## Deploy

From the repository root, with the Supabase CLI installed and linked to the Student Hub Supabase project:

```bash
supabase functions deploy calendar-integration --no-verify-jwt
```

The function manually validates the Supabase user access token for browser POST requests. The OAuth callback is a public GET endpoint and validates a short-lived, single-use, hashed state value before exchanging an authorization code.

## Required Edge Function secrets

Set these in Supabase Dashboard → Edge Functions → Secrets (or with `supabase secrets set`):

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `MICROSOFT_CLIENT_ID`
- `MICROSOFT_CLIENT_SECRET`
- `CALENDAR_TOKEN_ENCRYPTION_KEY`: base64 encoding of exactly 32 cryptographically random bytes.
- `CALENDAR_APP_RETURN_URL` (optional; defaults to the Student Hub GitHub Pages URL).

Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in hosted Edge Functions. Never put provider client secrets, the encryption key, or the service-role key in frontend code or GitHub.

Generate an encryption key locally with a secure random generator, for example:

```bash
openssl rand -base64 32
```

## OAuth redirect URI

Register this exact redirect URI in BOTH provider applications:

```
https://chuurjchjbchblqchswl.supabase.co/functions/v1/calendar-integration
```

Google OAuth scopes requested:
- `openid`, `email`, `profile`
- `https://www.googleapis.com/auth/calendar.events`

Microsoft delegated permissions requested:
- `User.Read`
- `Calendars.ReadWrite`
- `openid`, `profile`, `email`, `offline_access`

The function currently implements secure status checks and OAuth connect/callback/token storage. Event synchronization, token refresh, disconnect, and deletion reconciliation are intentionally not enabled yet; those are separate implementation steps.
