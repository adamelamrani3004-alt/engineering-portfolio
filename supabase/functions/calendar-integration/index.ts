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
    headers: {
      ...corsHeaders,
      ...(origin && ALLOWED_ORIGINS.has(origin) ? { "Access-Control-Allow-Origin": origin } : {}),
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

function htmlPage(title: string, message: string, success: boolean) {
  const color = success ? "#15803d" : "#b91c1c";
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><body style="font:16px system-ui;max-width:560px;margin:12vh auto;padding:24px;color:#172033"><h1>${title}</h1><p style="color:${color}">${message}</p><p>You can close this window and return to Student Hub.</p><script>setTimeout(()=>location.replace(${JSON.stringify(APP_RETURN_URL)}+"?calendar_connection=${success ? "success" : "error"}"),1200)</script></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );
}

function base64Url(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => binary += String.fromCharCode(byte));
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function randomState() {
  return base64Url(crypto.getRandomValues(new Uint8Array(32)));
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => binary += String.fromCharCode(byte));
  return btoa(binary);
}

function base64ToBytes(value: string) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

async function encryptionKey() {
  if (!TOKEN_ENCRYPTION_KEY) throw new Error("Calendar token encryption is not configured.");
  const raw = base64ToBytes(TOKEN_ENCRYPTION_KEY);
  if (raw.length !== 32) throw new Error("CALENDAR_TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  return await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

async function decryptToken(value: string) {
  const parts = value.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") throw new Error("Stored calendar token format is invalid. Please reconnect Google Calendar.");
  const key = await encryptionKey();
  const plaintext = await crypto.subtle.decrypt({ name: "AES-GCM", iv: base64ToBytes(parts[1]) }, key, base64ToBytes(parts[2]));
  return new TextDecoder().decode(plaintext);
}

async function encryptToken(token: string) {
  const key = await encryptionKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(token),
  );
  return `v1.${bytesToBase64(iv)}.${bytesToBase64(new Uint8Array(ciphertext))}`;
}

function providerConfig(provider: string) {
  if (provider === "google") {
    if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
      throw new Error("Google Calendar credentials are not configured on the server.");
    }
    return {
      authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenEndpoint: "https://oauth2.googleapis.com/token",
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      scopes: [
        "openid",
        "email",
        "profile",
        "https://www.googleapis.com/auth/calendar.events",
      ],
    };
  }

  if (provider === "outlook") {
    if (!MICROSOFT_CLIENT_ID || !MICROSOFT_CLIENT_SECRET) {
      throw new Error("Microsoft Calendar credentials are not configured on the server.");
    }
    return {
      authorizationEndpoint: `https://login.microsoftonline.com/${encodeURIComponent(MICROSOFT_TENANT)}/oauth2/v2.0/authorize`,
      tokenEndpoint: `https://login.microsoftonline.com/${encodeURIComponent(MICROSOFT_TENANT)}/oauth2/v2.0/token`,
      clientId: MICROSOFT_CLIENT_ID,
      clientSecret: MICROSOFT_CLIENT_SECRET,
      scopes: ["openid", "profile", "email", "offline_access", "User.Read", "Calendars.ReadWrite"],
    };
  }

  throw new Error("Unsupported calendar provider.");
}

async function authenticate(request: Request) {
  const authorization = request.headers.get("Authorization") ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) throw new Error("Please sign in to Student Hub.");
  const { data, error } = await admin.auth.getUser(match[1]);
  if (error || !data.user) throw new Error("Your session is invalid or has expired. Please sign in again.");
  return data.user;
}

async function createAuthorizationUrl(userId: string, provider: string) {
  const config = providerConfig(provider);
  const state = randomState();
  const stateHash = await sha256(state);
  const { error } = await admin.from("calendar_oauth_states").insert({
    state_hash: stateHash,
    user_id: userId,
    provider,
    redirect_uri: REDIRECT_URI,
    expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  });
  if (error) throw error;

  const url = new URL(config.authorizationEndpoint);
  url.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: config.scopes.join(" "),
    state,
  }).toString();

  if (provider === "google") {
    url.searchParams.set("access_type", "offline");
    url.searchParams.set("prompt", "consent");
    url.searchParams.set("include_granted_scopes", "true");
  } else {
    url.searchParams.set("response_mode", "query");
  }
  return url.toString();
}

async function exchangeAuthorizationCode(provider: string, code: string) {
  const config = providerConfig(provider);
  const body = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    code,
    redirect_uri: REDIRECT_URI,
    grant_type: "authorization_code",
    scope: config.scopes.join(" "),
  });
  const response = await fetch(config.tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const tokens = await response.json();
  if (!response.ok || !tokens.access_token) {
    console.error("Calendar OAuth token exchange failed:", provider, response.status);
    throw new Error("The calendar provider could not complete authorization. Please try connecting again.");
  }
  return tokens;
}

async function getProviderProfile(provider: string, accessToken: string) {
  const endpoint = provider === "google"
    ? "https://www.googleapis.com/oauth2/v2/userinfo"
    : "https://graph.microsoft.com/v1.0/me?$select=id,displayName,mail,userPrincipalName";
  const response = await fetch(endpoint, { headers: { Authorization: `Bearer ${accessToken}` } });
  if (!response.ok) return { id: null, email: null };
  const profile = await response.json();
  return {
    id: profile.id ?? null,
    email: profile.email ?? profile.mail ?? profile.userPrincipalName ?? null,
  };
}

async function handleOAuthCallback(url: URL) {
  const state = url.searchParams.get("state") ?? "";
  const code = url.searchParams.get("code") ?? "";
  const providerError = url.searchParams.get("error");
  if (providerError) return htmlPage("Calendar connection cancelled", "The provider did not grant access. You can try again from Student Hub.", false);
  if (!state || !code) return htmlPage("Calendar connection failed", "The authorization response was incomplete. Please try again.", false);

  const stateHash = await sha256(state);
  const { data: stateRow, error: stateError } = await admin
    .from("calendar_oauth_states")
    .select("*")
    .eq("state_hash", stateHash)
    .maybeSingle();
  if (stateError || !stateRow || new Date(stateRow.expires_at).getTime() < Date.now()) {
    return htmlPage("Calendar connection expired", "The authorization request expired or was already used. Please connect again.", false);
  }

  await admin.from("calendar_oauth_states").delete().eq("state_hash", stateHash);
  try {
    const tokens = await exchangeAuthorizationCode(stateRow.provider, code);
    const profile = await getProviderProfile(stateRow.provider, tokens.access_token);
    const { data: previous } = await admin
      .from("calendar_provider_connections")
      .select("refresh_token_ciphertext")
      .eq("user_id", stateRow.user_id)
      .eq("provider", stateRow.provider)
      .maybeSingle();

    const refreshToken = tokens.refresh_token
      ? await encryptToken(tokens.refresh_token)
      : previous?.refresh_token_ciphertext ?? null;

    const { error } = await admin.from("calendar_provider_connections").upsert({
      user_id: stateRow.user_id,
      provider: stateRow.provider,
      provider_account_id: profile.id,
      provider_email: profile.email,
      access_token_ciphertext: await encryptToken(tokens.access_token),
      refresh_token_ciphertext: refreshToken,
      token_expires_at: new Date(Date.now() + Number(tokens.expires_in ?? 3600) * 1000).toISOString(),
      granted_scopes: String(tokens.scope ?? "").split(" ").filter(Boolean),
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id,provider" });
    if (error) throw error;

    await admin.from("calendar_provider_sync_state").upsert({
      user_id: stateRow.user_id,
      provider: stateRow.provider,
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id,provider" });

    return htmlPage("Calendar connected", `${stateRow.provider === "google" ? "Google Calendar" : "Outlook Calendar"} is now connected to Student Hub.`, true);
  } catch (error) {
    console.error("Calendar OAuth callback failed:", error);
    return htmlPage("Calendar connection failed", "Student Hub could not securely save the connection. Please try again.", false);
  }
}

async function handleStatus(userId: string, origin: string) {
  const { data, error } = await admin
    .from("calendar_provider_connections")
    .select("provider,provider_email,connected_at")
    .eq("user_id", userId);
  if (error) throw error;

  const providers = {
    google: { connected: false, email: null as string | null, connected_at: null as string | null },
    outlook: { connected: false, email: null as string | null, connected_at: null as string | null },
  };
  for (const row of data ?? []) {
    if (row.provider === "google" || row.provider === "outlook") {
      providers[row.provider] = {
        connected: true,
        email: row.provider_email,
        connected_at: row.connected_at,
      };
    }
  }
  return json({ providers }, 200, origin);
}


const VALID_SYNC_MODES = ["two_way", "student_to_external", "external_to_student"] as const;
type SyncMode = typeof VALID_SYNC_MODES[number];
type CalendarProvider = "google" | "outlook";

async function getGoogleAccessToken(userId: string) {
  const { data: connection, error } = await admin.from("calendar_provider_connections")
    .select("access_token_ciphertext,refresh_token_ciphertext,token_expires_at")
    .eq("user_id", userId).eq("provider", "google").maybeSingle();
  if (error) throw error;
  if (!connection) throw new Error("Connect Google Calendar before synchronizing.");

  const expiry = connection.token_expires_at ? new Date(connection.token_expires_at).getTime() : 0;
  if (connection.access_token_ciphertext && expiry > Date.now() + 60_000) {
    return await decryptToken(connection.access_token_ciphertext);
  }
  if (!connection.refresh_token_ciphertext) throw new Error("Your Google authorization has expired. Reconnect Google Calendar to continue.");

  const refreshToken = await decryptToken(connection.refresh_token_ciphertext);
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const tokens = await response.json();
  if (!response.ok || !tokens.access_token) {
    console.error("Google token refresh failed:", response.status);
    throw new Error("Google Calendar authorization expired. Reconnect Google Calendar and try again.");
  }

  const { error: updateError } = await admin.from("calendar_provider_connections").update({
    access_token_ciphertext: await encryptToken(tokens.access_token),
    token_expires_at: new Date(Date.now() + Number(tokens.expires_in ?? 3600) * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  }).eq("user_id", userId).eq("provider", "google");
  if (updateError) throw updateError;
  return tokens.access_token as string;
}

function cleanCalendarDescription(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  return value
    .replace(/<\s*(br|\/p|\/div|\/li)\b[^>]*>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_match, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_match, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim() || null;
}

function googleEventToLocal(event: any) {
  const title = String(event.summary ?? "Untitled event").trim().slice(0, 250) || "Untitled event";
  const description = cleanCalendarDescription(event.description);
  const location = typeof event.location === "string" ? event.location : null;

  if (event.start?.date && event.end?.date) {
    const endDate = new Date(`${event.end.date}T00:00:00Z`);
    endDate.setUTCDate(endDate.getUTCDate() - 1);
    return {
      title, description, location, event_type: "personal", all_day: true,
      start_date: event.start.date, end_date: endDate.toISOString().slice(0, 10),
      starts_at: null, ends_at: null, reminder_enabled: true,
    };
  }
  if (event.start?.dateTime && event.end?.dateTime) {
    const start = new Date(event.start.dateTime);
    const end = new Date(event.end.dateTime);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) return null;
    return {
      title, description, location, event_type: "personal", all_day: false,
      start_date: null, end_date: null,
      starts_at: start.toISOString(), ends_at: end.toISOString(), reminder_enabled: true,
    };
  }
  return null;
}

async function handleGoogleImport(userId: string, origin: string) {
  const accessToken = await getGoogleAccessToken(userId);
  const now = new Date();
  const timeMin = new Date(now.getTime() - 365 * 86400000).toISOString();
  const timeMax = new Date(now.getTime() + 730 * 86400000).toISOString();

  const { data: maps, error: mapError } = await admin.from("calendar_event_sync_map")
    .select("calendar_event_id,external_event_id")
    .eq("user_id", userId).eq("provider", "google");
  if (mapError) throw mapError;
  const existingMaps = new Map((maps ?? []).map((map: any) => [map.external_event_id, map]));

  // Events exported from Student Hub are already represented by their source
  // records. Do not import them back as personal calendar events.
  const { data: sourceMaps, error: sourceMapError } = await admin.from("calendar_source_sync_map")
    .select("external_event_id")
    .eq("user_id", userId).eq("provider", "google");
  if (sourceMapError) throw sourceMapError;
  const studentHubExternalIds = new Set((sourceMaps ?? [])
    .map((map: any) => String(map.external_event_id ?? ""))
    .filter(Boolean));

  // Clean up duplicates created by earlier two-way syncs, when Student Hub
  // exports were mistakenly imported as personal events.
  const duplicateMaps = (maps ?? []).filter((map: any) =>
    studentHubExternalIds.has(String(map.external_event_id ?? ""))
  );
  for (const map of duplicateMaps) {
    const { error: cleanupError } = await admin.from("calendar_events").update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }).eq("id", map.calendar_event_id).eq("user_id", userId).is("deleted_at", null);
    if (cleanupError) throw cleanupError;

    const { error: mapCleanupError } = await admin.from("calendar_event_sync_map").delete()
      .eq("user_id", userId).eq("provider", "google")
      .eq("external_event_id", map.external_event_id);
    if (mapCleanupError) throw mapCleanupError;
  }

  let pageToken = "";
  let imported = 0;
  let updated = 0;
  let deleted = 0;
  let skipped = 0;
  do {
    const apiUrl = new URL("https://www.googleapis.com/calendar/v3/calendars/primary/events");
    apiUrl.searchParams.set("singleEvents", "true");
    apiUrl.searchParams.set("showDeleted", "true");
    apiUrl.searchParams.set("orderBy", "startTime");
    apiUrl.searchParams.set("timeMin", timeMin);
    apiUrl.searchParams.set("timeMax", timeMax);
    apiUrl.searchParams.set("maxResults", "2500");
    if (pageToken) apiUrl.searchParams.set("pageToken", pageToken);

    const response = await fetch(apiUrl, { headers: { Authorization: `Bearer ${accessToken}` } });
    const payload = await response.json();
    if (!response.ok) {
      console.error("Google Calendar events.list failed:", response.status, payload?.error?.message);
      throw new Error("Google Calendar could not return your events. Please try again.");
    }

    for (const event of payload.items ?? []) {
      if (!event.id) { skipped++; continue; }

      const isStudentHubEvent =
        event.extendedProperties?.private?.student_hub_managed === "true" ||
        studentHubExternalIds.has(String(event.id));
      if (isStudentHubEvent) {
        skipped++;
        continue;
      }

      const existing: any = existingMaps.get(event.id);
      if (event.status === "cancelled") {
        if (existing) {
          const { error } = await admin.from("calendar_events").update({
            deleted_at: new Date().toISOString(), updated_at: new Date().toISOString(),
          }).eq("id", existing.calendar_event_id).eq("user_id", userId).is("deleted_at", null);
          if (error) throw error;
          deleted++;
        }
        continue;
      }

      const localEvent = googleEventToLocal(event);
      if (!localEvent) { skipped++; continue; }
      let localId = existing?.calendar_event_id ?? null;
      if (localId) {
        const { error } = await admin.from("calendar_events").update({
          ...localEvent, updated_at: new Date().toISOString(), deleted_at: null,
        }).eq("id", localId).eq("user_id", userId);
        if (error) throw error;
        updated++;
      } else {
        const { data: inserted, error } = await admin.from("calendar_events")
          .insert({ ...localEvent, user_id: userId }).select("id").single();
        if (error) throw error;
        localId = inserted.id;
        imported++;
      }

      const { error: upsertError } = await admin.from("calendar_event_sync_map").upsert({
        user_id: userId, provider: "google", calendar_event_id: localId,
        external_event_id: event.id, external_etag: event.etag ?? null,
        external_updated_at: event.updated ?? null,
        last_synced_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      }, { onConflict: "user_id,provider,external_event_id" });
      if (upsertError) throw upsertError;
    }
    pageToken = payload.nextPageToken ?? "";
  } while (pageToken);

  const { error: stateError } = await admin.from("calendar_provider_sync_state").upsert({
    user_id: userId, provider: "google",
    last_successful_sync_at: new Date().toISOString(),
    last_sync_error: null, updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,provider" });
  if (stateError) throw stateError;

  return json({
    success: true, provider: "google", direction: "google_to_student_hub",
    imported, updated, deleted, skipped,
    message: `Google Calendar import completed: ${imported} imported, ${updated} updated, ${deleted} removed.`,
  }, 200, origin);
}


async function handleGoogleExport(userId: string, origin: string, timeZone: string) {
  const accessToken = await getGoogleAccessToken(userId);
  const { data: preference, error: preferenceError } = await admin.from("calendar_sync_preferences")
    .select("export_categories").eq("user_id", userId).eq("provider", "google").maybeSingle();
  if (preferenceError) throw preferenceError;
  const stored = preference?.export_categories && typeof preference.export_categories === "object" ? preference.export_categories : {};
  const categories = {
    personal: stored.personal !== false, timetable: stored.timetable !== false,
    exams: stored.exams !== false, assignments: stored.assignments !== false,
    study_sessions: stored.study_sessions !== false,
  };
  let created = 0, updated = 0, skipped = 0;
  const categoryCounts: Record<string, {created:number;updated:number;skipped:number}> = {};
  for (const key of Object.keys(categories)) categoryCounts[key] = {created:0,updated:0,skipped:0};
  const count = (category:string, kind:"created"|"updated"|"skipped") => {
    categoryCounts[category][kind]++;
    if (kind==="created") created++; else if (kind==="updated") updated++; else skipped++;
  };
  const addDays = (date:string, days:number) => {
    const d=new Date(date+"T00:00:00Z"); d.setUTCDate(d.getUTCDate()+days); return d.toISOString().slice(0,10);
  };
  const dateOnly = (value:unknown) => {
    if (typeof value !== "string" || !value) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(date);
    const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
    return `${part("year")}-${part("month")}-${part("day")}`;
  };
  const timeValue = (value:unknown) => {
    if(typeof value!=="string") return null;
    const m=value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/); if(!m) return null;
    const h=Number(m[1]), min=Number(m[2]); if(h>23||min>59) return null;
    return String(h).padStart(2,"0")+":"+String(min).padStart(2,"0")+":00";
  };
  const makeResource = (title:unknown, description?:unknown, location?:unknown):Record<string,unknown> => ({
    summary:String(title??"").trim().slice(0,250),
    description:cleanCalendarDescription(description)??undefined,
    location:typeof location==="string"&&location.trim()?location.trim():undefined,
  });
  const writeSourceEvent = async (category:string, sourceType:string, sourceKey:string, resource:Record<string,unknown>) => {
    if(!resource.summary){count(category,"skipped");return;}
    resource.extendedProperties = {
      private: {
        student_hub_managed: "true",
        student_hub_source_type: sourceType,
        student_hub_source_key: sourceKey,
      },
    };
    const {data:map,error}=await admin.from("calendar_source_sync_map").select("external_event_id")
      .eq("user_id",userId).eq("provider","google").eq("source_type",sourceType).eq("source_key",sourceKey).maybeSingle();
    if(error) throw error;
    let response:Response;
    if(map?.external_event_id){
      const url="https://www.googleapis.com/calendar/v3/calendars/primary/events/"+encodeURIComponent(map.external_event_id);
      const check=await fetch(url,{headers:{Authorization:"Bearer "+accessToken}});
      if(check.ok){
        const old=await check.json();
        if(old.eventType&&old.eventType!=="default"){count(category,"skipped");return;}
        response=await fetch(url,{method:"PATCH",headers:{Authorization:"Bearer "+accessToken,"Content-Type":"application/json"},body:JSON.stringify(resource)});
      }else if(check.status===404){
        response=await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events",{method:"POST",headers:{Authorization:"Bearer "+accessToken,"Content-Type":"application/json"},body:JSON.stringify(resource)});
      }else throw new Error("Google Calendar could not check an existing academic event.");
    }else{
      response=await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events",{method:"POST",headers:{Authorization:"Bearer "+accessToken,"Content-Type":"application/json"},body:JSON.stringify(resource)});
    }
    const result=await response.json();
    if(!response.ok||!result.id){console.error("Google Calendar source event write failed:",response.status,result?.error?.message);throw new Error("Student Hub could not export an academic activity to Google Calendar.");}
    const existed=Boolean(map?.external_event_id)&&result.id===map.external_event_id;
    const {error:saveError}=await admin.from("calendar_source_sync_map").upsert({
      user_id:userId,provider:"google",source_type:sourceType,source_key:sourceKey,
      external_event_id:result.id,external_etag:result.etag??null,external_updated_at:result.updated??null,
      last_synced_at:new Date().toISOString(),updated_at:new Date().toISOString(),
    },{onConflict:"user_id,provider,source_type,source_key"});
    if(saveError) throw saveError;
    count(category,existed?"updated":"created");
  };

  if(categories.personal){
    const {data:events,error}=await admin.from("calendar_events")
      .select("id,title,description,location,all_day,start_date,end_date,starts_at,ends_at")
      .eq("user_id",userId).is("deleted_at",null);
    if(error) throw error;
    const {data:maps,error:mapError}=await admin.from("calendar_event_sync_map")
      .select("calendar_event_id,external_event_id").eq("user_id",userId).eq("provider","google");
    if(mapError) throw mapError;
    const mapById=new Map((maps??[]).map((x:any)=>[x.calendar_event_id,x]));
    for(const event of events??[]){
      const resource=makeResource(event.title,event.description,event.location);
      resource.extendedProperties = {
        private: {
          student_hub_managed: "true",
          student_hub_source_type: "personal",
          student_hub_source_key: String(event.id),
        },
      };
      if(event.all_day){
        if(!event.start_date){count("personal","skipped");continue;}
        resource.start={date:event.start_date}; resource.end={date:addDays(event.end_date||event.start_date,1)};
      }else{
        if(!event.starts_at||!event.ends_at){count("personal","skipped");continue;}
        resource.start={dateTime:new Date(event.starts_at).toISOString()};
        resource.end={dateTime:new Date(event.ends_at).toISOString()};
      }
      const map:any=mapById.get(event.id); let response:Response;
      if(map?.external_event_id){
        const url="https://www.googleapis.com/calendar/v3/calendars/primary/events/"+encodeURIComponent(map.external_event_id);
        const check=await fetch(url,{headers:{Authorization:"Bearer "+accessToken}});
        if(check.ok){
          const old=await check.json(); if(old.eventType&&old.eventType!=="default"){count("personal","skipped");continue;}
          response=await fetch(url,{method:"PATCH",headers:{Authorization:"Bearer "+accessToken,"Content-Type":"application/json"},body:JSON.stringify(resource)});
        }else if(check.status===404){
          response=await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events",{method:"POST",headers:{Authorization:"Bearer "+accessToken,"Content-Type":"application/json"},body:JSON.stringify(resource)});
        }else throw new Error("Google Calendar could not check an existing personal event.");
      }else response=await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events",{method:"POST",headers:{Authorization:"Bearer "+accessToken,"Content-Type":"application/json"},body:JSON.stringify(resource)});
      const result=await response.json(); if(!response.ok||!result.id) throw new Error("Student Hub could not export a personal event.");
      const existed=Boolean(map?.external_event_id)&&result.id===map.external_event_id;
      const {error:saveError}=await admin.from("calendar_event_sync_map").upsert({
        user_id:userId,provider:"google",calendar_event_id:event.id,external_event_id:result.id,
        external_etag:result.etag??null,external_updated_at:result.updated??null,
        last_synced_at:new Date().toISOString(),updated_at:new Date().toISOString(),
      },{onConflict:"user_id,provider,calendar_event_id"});
      if(saveError) throw saveError; count("personal",existed?"updated":"created");
    }
  }

  if(categories.timetable){
    const [
      {data:entries,error:entriesError},
      {data:courses,error:coursesError},
      {data:periods,error:periodsError},
      {data:existingMaps,error:mapsError},
    ] = await Promise.all([
      admin.from("timetable_entries").select("*").eq("user_id",userId),
      admin.from("courses").select("id,academic_period_id").eq("user_id",userId),
      admin.from("academic_periods").select("id,start_date,end_date").eq("user_id",userId),
      admin.from("calendar_source_sync_map").select("source_key,external_event_id")
        .eq("user_id",userId).eq("provider","google").eq("source_type","timetable"),
    ]);
    if(entriesError) throw entriesError;
    if(coursesError) throw coursesError;
    if(periodsError) throw periodsError;
    if(mapsError) throw mapsError;

    const courseById = new Map((courses ?? []).map((course:any) => [String(course.id), course]));
    const periodById = new Map((periods ?? []).map((period:any) => [String(period.id), period]));
    const validPeriods = (periods ?? []).filter((period:any) =>
      /^\d{4}-\d{2}-\d{2}$/.test(String(period.start_date ?? "")) &&
      /^\d{4}-\d{2}-\d{2}$/.test(String(period.end_date ?? "")) &&
      period.end_date >= period.start_date
    );
    const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const planned = new Map<string,{entry:any;date:string;start:string;end:string}>();

    if (validPeriods.length === 0) {
      for (const entry of entries ?? []) count("timetable","skipped");
    } else {
      for (const entry of entries ?? []) {
        const start = timeValue(entry.start_time);
        const end = timeValue(entry.end_time);
        const weekday = days.indexOf(String(entry.day_of_week ?? ""));
        if (!entry.id || !start || !end || weekday < 0 || end <= start) {
          count("timetable","skipped");
          continue;
        }

        const linkedCourse = entry.course_id ? courseById.get(String(entry.course_id)) : null;
        const assignedPeriod = linkedCourse?.academic_period_id
          ? periodById.get(String(linkedCourse.academic_period_id))
          : null;
        const applicablePeriods = assignedPeriod ? [assignedPeriod] : validPeriods;

        for (const period of applicablePeriods) {
          if (!period || period.end_date < period.start_date) continue;
          for (let date = String(period.start_date); date <= String(period.end_date); date = addDays(date,1)) {
            const weekdayForDate = new Date(date + "T00:00:00Z").getUTCDay();
            if (weekdayForDate !== weekday) continue;
            const key = String(entry.id) + ":" + date;
            planned.set(key,{entry,date,start,end});
          }
        }
      }
    }

    // Remove the old 52-week recurring events and any dated class events
    // that no longer fall inside the student's configured academic periods.
    const desiredKeys = new Set(planned.keys());
    for (const map of existingMaps ?? []) {
      const sourceKey = String(map.source_key ?? "");
      const isLegacyRecurringKey = (entries ?? []).some((entry:any) => String(entry.id) === sourceKey);
      if (!isLegacyRecurringKey && desiredKeys.has(sourceKey)) continue;

      if (map.external_event_id) {
        const deleteUrl = "https://www.googleapis.com/calendar/v3/calendars/primary/events/" +
          encodeURIComponent(map.external_event_id);
        const deletion = await fetch(deleteUrl,{method:"DELETE",headers:{Authorization:"Bearer "+accessToken}});
        if (!deletion.ok && deletion.status !== 404 && deletion.status !== 410) {
          console.error("Could not remove an outdated timetable event:",deletion.status);
          throw new Error("Google Calendar could not remove an outdated class event. Please try again.");
        }
      }
      const {error:deleteMapError} = await admin.from("calendar_source_sync_map").delete()
        .eq("user_id",userId).eq("provider","google").eq("source_type","timetable").eq("source_key",sourceKey);
      if (deleteMapError) throw deleteMapError;
    }

    for (const [sourceKey,item] of planned) {
      const resource = makeResource(
        item.entry.title,
        "Class" + (item.entry.room ? " · Room: " + item.entry.room : "")
      );
      resource.start = {dateTime:item.date + "T" + item.start,timeZone};
      resource.end = {dateTime:item.date + "T" + item.end,timeZone};
      await writeSourceEvent("timetable","timetable",sourceKey,resource);
    }
  }

  if(categories.exams){
    const {data:exams,error}=await admin.from("exams").select("*").eq("user_id",userId);
    if(error) throw error;
    for(const exam of exams??[]){
      const date=typeof exam.exam_date==="string"?new Date(exam.exam_date):null;
      if(!exam.id||!date||Number.isNaN(date.getTime())){count("exams","skipped");continue;}
      const resource=makeResource(exam.title,[exam.exam_type,exam.notes].filter(Boolean).join("\n"),exam.location);
      resource.start={dateTime:date.toISOString()}; resource.end={dateTime:new Date(date.getTime()+3600000).toISOString()};
      await writeSourceEvent("exams","exam",String(exam.id),resource);
    }
  }

  if(categories.assignments){
    const {data:assignments,error}=await admin.from("assignments").select("*").eq("user_id",userId);
    if(error) throw error;
    for(const item of assignments??[]){
      const due=dateOnly(item.due_date);
      if(!item.id||!due){count("assignments","skipped");continue;}
      const resource=makeResource(item.title,item.description);
      resource.start={date:due}; resource.end={date:addDays(due,1)};
      await writeSourceEvent("assignments","assignment",String(item.id),resource);
    }
  }

  if(categories.study_sessions){
    const {data:sessions,error}=await admin.from("study_sessions").select("*").eq("user_id",userId);
    if(error) throw error;
    for(const session of sessions??[]){
      const date=dateOnly(session.study_date), start=timeValue(session.start_time), end=timeValue(session.end_time);
      if(!session.id||!date||!start||!end||end<=start){count("study_sessions","skipped");continue;}
      const resource=makeResource(session.title,session.description);
      resource.start={dateTime:date+"T"+start,timeZone};
      resource.end={dateTime:date+"T"+end,timeZone};
      await writeSourceEvent("study_sessions","study_session",String(session.id),resource);
    }
  }

  const {error:stateError}=await admin.from("calendar_provider_sync_state").upsert({
    user_id:userId,provider:"google",last_successful_sync_at:new Date().toISOString(),
    last_sync_error:null,updated_at:new Date().toISOString(),
  },{onConflict:"user_id,provider"});
  if(stateError) throw stateError;
  return json({
    success:true,provider:"google",direction:"student_hub_to_google",created,updated,skipped,
    categories:categoryCounts,
    disabled_categories:Object.keys(categories).filter((key)=>!categories[key as keyof typeof categories]),
    message:"Google Calendar export completed: "+created+" created, "+updated+" updated, "+skipped+" skipped.",
  },200,origin);
}

async function handleGetPreferences(userId: string, origin: string) {
  const { data, error } = await admin
    .from("calendar_sync_preferences")
    .select("provider,sync_mode,export_categories")
    .eq("user_id", userId);
  if (error) throw error;

  const preferences: Record<CalendarProvider, SyncMode> = {
    google: "two_way",
    outlook: "two_way",
  };
  const defaultCategories = { personal: true, timetable: true, exams: true, assignments: true, study_sessions: true };
  const export_categories: Record<CalendarProvider, typeof defaultCategories> = {
    google: { ...defaultCategories },
    outlook: { ...defaultCategories },
  };

  for (const row of data ?? []) {
    if (
      (row.provider === "google" || row.provider === "outlook") &&
      VALID_SYNC_MODES.includes(row.sync_mode as SyncMode)
    ) {
      preferences[row.provider] = row.sync_mode as SyncMode;
      const stored = row.export_categories && typeof row.export_categories === "object" ? row.export_categories : {};
      export_categories[row.provider] = {
        personal: stored.personal !== false,
        timetable: stored.timetable !== false,
        exams: stored.exams !== false,
        assignments: stored.assignments !== false,
        study_sessions: stored.study_sessions !== false,
      };
    }
  }

  return json({ preferences, export_categories }, 200, origin);
}

async function handleSaveCategories(userId: string, provider: string, value: unknown, origin: string) {
  if (provider !== "google" && provider !== "outlook") {
    return json({ error: "Choose Google Calendar or Outlook." }, 400, origin);
  }
  const input = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const export_categories = {
    personal: input.personal !== false,
    timetable: input.timetable !== false,
    exams: input.exams !== false,
    assignments: input.assignments !== false,
    study_sessions: input.study_sessions !== false,
  };
  const { error } = await admin.from("calendar_sync_preferences").upsert({
    user_id: userId,
    provider,
    export_categories,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,provider" });
  if (error) throw error;
  return json({ saved: true, provider, export_categories }, 200, origin);
}

async function handleSavePreference(
  userId: string,
  provider: string,
  syncMode: string,
  origin: string,
) {
  if (provider !== "google" && provider !== "outlook") {
    return json({ error: "Choose Google Calendar or Outlook." }, 400, origin);
  }
  if (!VALID_SYNC_MODES.includes(syncMode as SyncMode)) {
    return json({ error: "Choose a valid calendar synchronization mode." }, 400, origin);
  }

  const { error } = await admin
    .from("calendar_sync_preferences")
    .upsert(
      {
        user_id: userId,
        provider,
        sync_mode: syncMode,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,provider" },
    );
  if (error) throw error;

  return json({ saved: true, provider, sync_mode: syncMode }, 200, origin);
}

Deno.serve(async (request) => {
  const origin = request.headers.get("Origin") ?? "";
  if (request.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        ...corsHeaders,
        ...(ALLOWED_ORIGINS.has(origin) ? { "Access-Control-Allow-Origin": origin } : {}),
      },
    });
  }

  const url = new URL(request.url);
  if (request.method === "GET" && (url.searchParams.has("code") || url.searchParams.has("error"))) {
    try {
      return await handleOAuthCallback(url);
    } catch (error) {
      console.error("Calendar callback handler error:", error);
      return htmlPage("Calendar connection failed", "An unexpected error occurred. Please try again from Student Hub.", false);
    }
  }

  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, origin);
  if (!ALLOWED_ORIGINS.has(origin)) return json({ error: "This origin is not allowed." }, 403);

  try {
    const user = await authenticate(request);
    const body = await request.json();
    const action = String(body.action ?? "");
    const provider = String(body.provider ?? "");

    if (action === "status") return await handleStatus(user.id, origin);

    if (action === "get_preferences") {
      return await handleGetPreferences(user.id, origin);
    }

    if (action === "save_categories") {
      return await handleSaveCategories(user.id, provider, body.export_categories, origin);
    }

    if (action === "save_preference") {
      return await handleSavePreference(
        user.id,
        provider,
        String(body.sync_mode ?? ""),
        origin,
      );
    }

    if (action === "connect") {
      if (!["google", "outlook"].includes(provider)) {
        return json({ error: "Choose Google Calendar or Outlook." }, 400, origin);
      }
      const authorization_url = await createAuthorizationUrl(user.id, provider);
      return json({ authorization_url }, 200, origin);
    }

    if (action === "sync") {
      if (provider !== "google") return json({ error: "Google Calendar import is being implemented first. Outlook synchronization is not available yet." }, 501, origin);
      return await handleGoogleImport(user.id, origin);
    }

    if (action === "export") {
      if (provider !== "google") return json({ error: "Outlook export is not available yet." }, 501, origin);
      const requestedTimeZone = typeof body.time_zone === "string" ? body.time_zone : "UTC";
      let timeZone = "UTC";
      try {
        new Intl.DateTimeFormat("en", { timeZone: requestedTimeZone });
        timeZone = requestedTimeZone;
      } catch {
        return json({ error: "The browser supplied an invalid time zone. Please refresh Student Hub and try again." }, 400, origin);
      }
      return await handleGoogleExport(user.id, origin, timeZone);
    }

    return json({ error: "Unsupported calendar integration action." }, 400, origin);
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : error && typeof error === "object" && "message" in error
      ? String(error.message)
      : "Calendar integration failed.";
    const status = message.includes("sign in") || message.includes("session") ? 401 : 400;
    console.error("Calendar integration request failed:", message, error);
    return json({ error: message }, status, origin);
  }
});
