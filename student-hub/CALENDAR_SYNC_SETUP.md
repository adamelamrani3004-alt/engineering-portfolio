# Student Hub calendar synchronization setup

The Google Calendar and Outlook integration is implemented as a Supabase Edge Function. OAuth client secrets and refresh tokens stay on the server; do not put them in `index.html`, `script.js`, GitHub Pages, or chat messages.

## 1. Database

Run the SQL in:

`supabase/migrations/202612200001_calendar_integration.sql`

Run it in the SQL Editor of the Supabase project used by Student Hub. This is part of the final database setup bundle; do not run it twice unless you are intentionally reapplying the idempotent migration.

## 2. Register OAuth applications

Use the same callback URL for both providers:

`https://chuurjchjbchblqchswl.supabase.co/functions/v1/calendar-integration`

**Google Cloud**
- Create or select a Google Cloud project and enable the Google Calendar API.
- Configure the OAuth consent screen.
- Create an OAuth Client ID of type **Web application**.
- Add the callback URL above as an authorized redirect URI.
- Keep the Client ID and Client Secret for the Supabase secrets step.

**Microsoft Entra**
- Register an application.
- Add the callback URL above as a **Web** redirect URI.
- Enable accounts you intend to use (personal Microsoft accounts and organizational accounts, if desired).
- Add delegated Microsoft Graph permissions: `User.Read` and `Calendars.ReadWrite`.
- Keep the Application (client) ID and create a client secret.

Provider consent/testing restrictions can apply while OAuth applications remain in development mode.

## 3. Configure Supabase secrets

Generate a private 32-byte encryption key locally. With Node.js:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Keep the output private. Set these secrets in the Supabase project (Dashboard → Edge Functions → Secrets, or with the Supabase CLI):

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `MICROSOFT_CLIENT_ID`
- `MICROSOFT_CLIENT_SECRET`
- `TOKEN_ENCRYPTION_KEY` (the generated base64 key)
- `SUPABASE_ANON_KEY` (the project's publishable/anon key)
- `APP_ORIGIN` = `https://adamelamrani3004-alt.github.io`
- `APP_REDIRECT_URL` = `https://adamelamrani3004-alt.github.io/engineering-portfolio/student-hub/`
- `CALENDAR_REDIRECT_URI` = `https://chuurjchjbchblqchswl.supabase.co/functions/v1/calendar-integration`

Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions. Never expose the service-role key or encryption key.

## 4. Deploy the Edge Function

From the `student-hub` directory, link the Supabase project if needed, then deploy:

```powershell
supabase functions deploy calendar-integration --no-verify-jwt
```

The function validates the signed-in user's access token itself. The OAuth callback is provider-to-server and therefore cannot use the normal Supabase gateway JWT check.

## 5. Connect and test

1. Sign in to Student Hub.
2. Open Calendar and connect Google or Outlook.
3. Approve the requested calendar permissions.
4. Return to Student Hub and click **Sync now**.
5. Add a test event in Student Hub and sync; verify it appears in the connected provider.
6. Edit and delete test events on each side, then sync again to verify propagation.

## Current behavior and limitations

- Each provider is connected independently.
- Sync is bidirectional and includes create, update, and delete propagation.
- Sync runs when you click **Sync now**, and periodically about every five minutes while the Student Hub page is open and visible. It does not run in the background while the page is closed.
- Student Hub's calendar currently stores date-only events. Imported provider events are therefore represented as date-only entries; time-of-day details are not preserved yet.
- The current first implementation uses full event-list reconciliation rather than provider push notifications/delta subscriptions. Very large calendars may take longer to sync.
- Avoid editing the same event on both services at exactly the same time; the latest provider event update wins when a conflict is detected.
