import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const APP_RETURN_URL =
  Deno.env.get("CALENDAR_APP_RETURN_URL") ??
  "https://adamelamrani3004-alt.github.io/engineering-portfolio/student-hub/";
const GOOGLE_CLIENT_ID = Deno.env.get("GOOGLE_CLIENT_ID") ?? "";
const GOOGLE_CLIENT_SECRET = Deno.env.get("GOOGLE_CLIENT_SECRET") ?? "";
const MICROSOFT_CLIENT_ID = Deno.env.get("MICROSOFT_CLIENT_ID") ?? "";
const MICROSOFT_CLIENT_SECRET = Deno.env.get("MICROSOFT_CLIENT_SECRET") ?? "";
const MICROSOFT_TENANT = Deno.env.get("MICROSOFT_TENANT") ?? "common";
const TOKEN_ENCRYPTION_KEY = Deno.env.get("CALENDAR_TOKEN_ENCRYPTION_KEY") ?? "";

const REDIRECT_URI = `${SUPABASE_URL}/functions/v1/calendar-integration`;
const ALLOWED_ORIGINS = new Set([
  "https://adamelamrani3004-alt.github.io",
  "http://localhost:5500",
  "http://127.0.0.1:5500",
]);

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const corsHeaders = {
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

function json(data: unknown, status = 200, origin = "") {
  return new Response(JSON.stringify(data), {
    status,
