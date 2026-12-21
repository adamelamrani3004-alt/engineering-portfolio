# Student Hub AI Worker

This is the server-side AI endpoint for Student Hub. It is deliberately separate from the GitHub Pages frontend so that AI credentials and provider access are never exposed in browser JavaScript.

## Security design

- Accepts requests only from the Student Hub GitHub Pages origin.
- Requires a Supabase access token and validates it against Supabase Auth on every request.
- Does not trust a user ID supplied by the browser.
- Uses a Workers AI binding; no Cloudflare API token is placed in frontend code.
- Does not store prompts, responses, or academic context in this Worker.
- Does not log request bodies or student academic information.
- Academic context is optional. The frontend must ask for explicit consent before including it.
- Limits question and context sizes.
- The model is instructed to suggest actions only; it cannot write to the student's database.

## Deploy prerequisites

1. In Cloudflare, create a Worker named `student-hub-ai`.
2. Connect the Workers AI binding named `AI` (the Wrangler config already declares it).
3. Add these Worker environment variables:
   - `SUPABASE_URL`: `https://chuurjchjbchblqchswl.supabase.co`
   - `SUPABASE_ANON_KEY`: the Supabase publishable/anon key used by Student Hub. Store it as a Worker variable; it is a public project key, not a service-role key.
   - `ALLOWED_ORIGIN`: `https://adamelamrani3004-alt.github.io`
4. Deploy this folder with Wrangler, or create the Worker from the Cloudflare dashboard and upload `src/index.ts`.
5. Test authentication and CORS before connecting the frontend.

## Free usage

Workers AI currently documents a free allocation of 10,000 Neurons per day. Requests fail when the free allocation is exhausted on the Free plan; they do not automatically upgrade to paid usage. Monitor usage in the Cloudflare dashboard and do not enable a paid Workers plan for this project.

## Important

The frontend is not connected yet. Do not share academic data with this endpoint until the Student Hub consent step is implemented and tested. Do not add a service-role key, Google OAuth secret, or any other privileged credential here.
