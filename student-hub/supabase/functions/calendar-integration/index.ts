import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("APP_ORIGIN") || "https://adamelamrani3004-alt.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const appRedirect = Deno.env.get("APP_REDIRECT_URL") || "https://adamelamrani3004-alt.github.io/engineering-portfolio/student-hub/";
const redirectUri = Deno.env.get("CALENDAR_REDIRECT_URI") || `${supabaseUrl}/functions/v1/calendar-integration`;
const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
function required(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing server configuration: ${name}`);
  return value;
}
function b64(bytes: Uint8Array) { return btoa(String.fromCharCode(...bytes)); }
function unb64(value: string) { return Uint8Array.from(atob(value), c => c.charCodeAt(0)); }
async function encryptionKey() {
  const raw = unb64(required("TOKEN_ENCRYPTION_KEY"));
  if (raw.length !== 32) throw new Error("TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
async function encryptTokens(tokens: unknown) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await encryptionKey();
  const data = new TextEncoder().encode(JSON.stringify(tokens));
  const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data);
  return { token_ciphertext: b64(new Uint8Array(encrypted)), token_iv: b64(iv) };
}
async function decryptTokens(row: any) {
  const key = await encryptionKey();
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(row.token_iv) }, key, unb64(row.token_ciphertext));
  return JSON.parse(new TextDecoder().decode(decrypted));
}
async function authenticatedUser(req: Request) {
  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) throw new Error("Sign in to Student Hub first.");
  const client = createClient(supabaseUrl, required("SUPABASE_ANON_KEY"), { auth: { persistSession: false } });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) throw new Error("Your session is invalid. Please sign in again.");
  return data.user;
}
function providerConfig(provider: string) {
  if (provider === "google") return {
    clientId: required("GOOGLE_CLIENT_ID"),
    clientSecret: required("GOOGLE_CLIENT_SECRET"),
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scope: "openid email https://www.googleapis.com/auth/calendar.events",
  };
  if (provider === "outlook") return {
    clientId: required("MICROSOFT_CLIENT_ID"),
    clientSecret: required("MICROSOFT_CLIENT_SECRET"),
    authUrl: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
    tokenUrl: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
    scope: "openid profile email offline_access User.Read Calendars.ReadWrite",
  };
  throw new Error("Unknown calendar provider.");
}
async function startOAuth(userId: string, provider: string) {
  const config = providerConfig(provider);
  const state = b64(crypto.getRandomValues(new Uint8Array(32))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");
  const { error } = await db.from("calendar_oauth_states").insert({
    state, user_id: userId, provider,
    expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  });
  if (error) throw error;
  const url = new URL(config.authUrl);
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", config.scope);
  url.searchParams.set("state", state);
  if (provider === "google") {
    url.searchParams.set("access_type", "offline");
    url.searchParams.set("prompt", "consent");
  }
  return url.toString();
}
async function exchangeCode(provider: string, code: string) {
  const config = providerConfig(provider);
  const body = new URLSearchParams({
    client_id: config.clientId, client_secret: config.clientSecret,
    code, redirect_uri: redirectUri, grant_type: "authorization_code",
  });
  const response = await fetch(config.tokenUrl, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error_description || result.error || "Provider token exchange failed.");
  return result;
}
async function callback(req: Request) {
  const url = new URL(req.url);
  const state = url.searchParams.get("state");
  const code = url.searchParams.get("code");
  const providerError = url.searchParams.get("error_description") || url.searchParams.get("error");
  if (!state) return Response.redirect(`${appRedirect}?calendar_error=Missing+OAuth+state#calendar`, 302);
  const { data: stateRow, error: stateError } = await db.from("calendar_oauth_states").select("*").eq("state", state).maybeSingle();
  if (stateError || !stateRow || new Date(stateRow.expires_at).getTime() < Date.now()) {
    return Response.redirect(`${appRedirect}?calendar_error=Invalid+or+expired+OAuth+state#calendar`, 302);
  }
  await db.from("calendar_oauth_states").delete().eq("state", state);
  if (providerError || !code) return Response.redirect(`${appRedirect}?calendar_error=${encodeURIComponent(providerError || "Authorization+cancelled")}#calendar`, 302);
  try {
    const tokens = await exchangeCode(stateRow.provider, code);
    const encrypted = await encryptTokens(tokens);
    await db.from("calendar_provider_connections").upsert({
      user_id: stateRow.user_id, provider: stateRow.provider, ...encrypted,
      token_expires_at: tokens.expires_in ? new Date(Date.now() + Number(tokens.expires_in) * 1000).toISOString() : null,
      connected_at: new Date().toISOString(), last_sync_error: null,
    }, { onConflict: "user_id,provider" });
    return Response.redirect(`${appRedirect}?calendar_connected=${stateRow.provider}#calendar`, 302);
  } catch (error) {
    return Response.redirect(`${appRedirect}?calendar_error=${encodeURIComponent((error as Error).message)}#calendar`, 302);
  }
}
async function refreshAccessToken(provider: string, tokens: any) {
  if (!tokens.refresh_token) throw new Error("No refresh token is available. Disconnect and reconnect this calendar.");
  const config = providerConfig(provider);
  const body = new URLSearchParams({
    client_id: config.clientId, client_secret: config.clientSecret,
    refresh_token: tokens.refresh_token, grant_type: "refresh_token",
  });
  const response = await fetch(config.tokenUrl, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
  const updated = await response.json();
  if (!response.ok) throw new Error(updated.error_description || updated.error || "Could not refresh provider access.");
  return { ...tokens, ...updated, refresh_token: updated.refresh_token || tokens.refresh_token };
}
async function getConnection(userId: string, provider: string) {
  const { data, error } = await db.from("calendar_provider_connections").select("*").eq("user_id", userId).eq("provider", provider).maybeSingle();
  if (error) throw error;
  if (!data) throw new Error(`${provider === "google" ? "Google" : "Outlook"} Calendar is not connected.`);
  let tokens = await decryptTokens(data);
  if (!tokens.access_token || (data.token_expires_at && new Date(data.token_expires_at).getTime() < Date.now() + 60000)) {
    tokens = await refreshAccessToken(provider, tokens);
    const encrypted = await encryptTokens(tokens);
    const { error: saveError } = await db.from("calendar_provider_connections").update({
      ...encrypted,
      token_expires_at: new Date(Date.now() + Number(tokens.expires_in || 3600) * 1000).toISOString(),
    }).eq("id", data.id);
    if (saveError) throw saveError;
  }
  return { row: data, tokens };
}
async function providerRequest(provider: string, token: string, url: string, init: RequestInit = {}) {
  const response = await fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  if (response.status === 204) return null;
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error?.message || body?.error_description || `${provider} API returned ${response.status}`);
  return body;
}
function normalizeRemote(provider: string, item: any) {
  if (provider === "google") {
    return {
      id: item.id, title: item.summary || "(No title)", date: item.start?.date || item.start?.dateTime?.slice(0,10),
      description: item.description || null, updated: item.updated || null,
      deleted: item.status === "cancelled",
    };
  }
  return {
    id: item.id, title: item.subject || "(No title)",
    date: item.start?.dateTime ? item.start.dateTime.slice(0,10) : item.start?.date,
    description: item.bodyPreview || null, updated: item.lastModifiedDateTime || null,
    deleted: item.isCancelled === true,
  };
}
async function listRemoteEvents(provider: string, token: string) {
  let url = provider === "google"
    ? "https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=250&showDeleted=true&singleEvents=true"
    : "https://graph.microsoft.com/v1.0/me/events?$top=100&$select=id,subject,start,bodyPreview,lastModifiedDateTime,isCancelled";
  const items: any[] = [];
  while (url) {
    const page = await providerRequest(provider, token, url);
    items.push(...(provider === "google" ? (page.items || []) : (page.value || [])));
    url = provider === "google" ? page.nextPageToken ? `https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=250&showDeleted=true&singleEvents=true&pageToken=${encodeURIComponent(page.nextPageToken)}` : "" : (page["@odata.nextLink"] || "");
  }
  return items.map(item => normalizeRemote(provider, item)).filter(item => item.id && item.date);
}
async function createRemoteEvent(provider: string, token: string, event: any) {
  if (provider === "google") {
    return await providerRequest(provider, token, "https://www.googleapis.com/calendar/v3/calendars/primary/events", {
      method: "POST", body: JSON.stringify({ summary: event.title, description: event.description || "", start: { date: event.start_date }, end: { date: nextDate(event.start_date) } }),
    });
  }
  return await providerRequest(provider, token, "https://graph.microsoft.com/v1.0/me/events", {
    method: "POST", body: JSON.stringify({
      subject: event.title, body: { contentType: "text", content: event.description || "" },
      isAllDay: true, start: { dateTime: event.start_date + "T00:00:00", timeZone: "UTC" },
      end: { dateTime: nextDate(event.start_date) + "T00:00:00", timeZone: "UTC" },
    }),
  });
}
function nextDate(date: string) {
  const d = new Date(date + "T00:00:00Z"); d.setUTCDate(d.getUTCDate()+1); return d.toISOString().slice(0,10);
}
async function updateRemoteEvent(provider: string, token: string, externalId: string, event: any) {
  const base = provider === "google"
    ? `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(externalId)}`
    : `https://graph.microsoft.com/v1.0/me/events/${encodeURIComponent(externalId)}`;
  const body = provider === "google"
    ? { summary: event.title, description: event.description || "", start: { date: event.start_date }, end: { date: nextDate(event.start_date) } }
    : { subject: event.title, body: { contentType: "text", content: event.description || "" }, isAllDay: true, start: { dateTime: event.start_date+"T00:00:00", timeZone: "UTC" }, end: { dateTime: nextDate(event.start_date)+"T00:00:00", timeZone: "UTC" } };
  return await providerRequest(provider, token, base, { method: "PATCH", body: JSON.stringify(body) });
}
async function syncProvider(userId: string, provider: string) {
  const { row, tokens } = await getConnection(userId, provider);
  const remoteItems = await listRemoteEvents(provider, tokens.access_token);
  const { data: localEvents, error: localError } = await db.from("calendar_events").select("*").eq("user_id", userId);
  if (localError) throw localError;
  const { data: mappings, error: mapError } = await db.from("calendar_event_integrations").select("*").eq("user_id", userId).eq("provider", provider);
  if (mapError) throw mapError;
  const byExternal = new Map((mappings || []).map((m: any) => [m.external_event_id, m]));
  const byLocal = new Map((mappings || []).filter((m: any) => m.calendar_event_id).map((m: any) => [m.calendar_event_id, m]));
  let processed = 0;
  for (const remote of remoteItems) {
    const mapping: any = byExternal.get(remote.id);
    if (remote.deleted) {
      if (mapping?.calendar_event_id) await db.from("calendar_events").update({ deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", mapping.calendar_event_id).eq("user_id", userId);
      if (mapping) await db.from("calendar_event_integrations").update({ is_deleted: true, updated_at: new Date().toISOString() }).eq("id", mapping.id);
      processed++; continue;
    }
    if (!remote.date) continue;
    if (mapping?.calendar_event_id) {
      const local = localEvents?.find((e: any) => e.id === mapping.calendar_event_id);
      let syncedLocalUpdatedAt = local?.updated_at || null;
      if (local && !local.deleted_at && remote.updated && (!local.updated_at || new Date(remote.updated) > new Date(local.updated_at))) {
        syncedLocalUpdatedAt = new Date().toISOString();
        await db.from("calendar_events").update({ title: remote.title, start_date: remote.date, description: remote.description, updated_at: syncedLocalUpdatedAt }).eq("id", local.id);
      }
      await db.from("calendar_event_integrations").update({ local_updated_at: syncedLocalUpdatedAt, external_updated_at: remote.updated, is_deleted: false, updated_at: new Date().toISOString() }).eq("id", mapping.id);
    } else {
      const duplicate = (localEvents || []).find((event: any) =>
        !event.deleted_at && !byLocal.has(event.id) && event.title === remote.title && event.start_date === remote.date &&
        (event.description || null) === (remote.description || null)
      );
      let localId = duplicate?.id;
      let localUpdatedAt = duplicate?.updated_at;
      if (!localId) {
        const { data: inserted, error } = await db.from("calendar_events").insert({
          user_id: userId, title: remote.title, start_date: remote.date, event_type: "personal",
          description: remote.description, updated_at: new Date().toISOString(),
        }).select("id,updated_at").single();
        if (error) throw error;
        localId = inserted.id;
        localUpdatedAt = inserted.updated_at;
      }
      const { error: linkError } = await db.from("calendar_event_integrations").insert({
        user_id: userId, provider, calendar_event_id: localId, external_event_id: remote.id,
        external_updated_at: remote.updated, local_updated_at: localUpdatedAt,
      });
      if (linkError) throw linkError;
    }
    processed++;
  }
  for (const event of localEvents || []) {
    const mapping: any = byLocal.get(event.id);
    if (mapping?.is_deleted) continue;
    if (event.deleted_at) {
      if (mapping && !mapping.is_deleted) {
        const url = provider === "google"
          ? `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(mapping.external_event_id)}`
          : `https://graph.microsoft.com/v1.0/me/events/${encodeURIComponent(mapping.external_event_id)}`;
        await providerRequest(provider, tokens.access_token, url, { method: "DELETE" });
        await db.from("calendar_event_integrations").update({ is_deleted: true, updated_at: new Date().toISOString() }).eq("id", mapping.id);
      }
      continue;
    }
    if (!mapping) {
      const created = await createRemoteEvent(provider, tokens.access_token, event);
      await db.from("calendar_event_integrations").insert({
        user_id: userId, provider, calendar_event_id: event.id, external_event_id: created.id,
        local_updated_at: event.updated_at, external_updated_at: created.updated || created.lastModifiedDateTime,
      });
      processed++;
    } else if (!mapping.is_deleted && event.updated_at && (!mapping.local_updated_at || new Date(event.updated_at) > new Date(mapping.local_updated_at))) {
      await updateRemoteEvent(provider, tokens.access_token, mapping.external_event_id, event);
      await db.from("calendar_event_integrations").update({ local_updated_at: event.updated_at, updated_at: new Date().toISOString() }).eq("id", mapping.id);
      processed++;
    }
  }
  await db.from("calendar_provider_connections").update({ last_synced_at: new Date().toISOString(), last_sync_error: null }).eq("id", row.id);
  return { synced: processed };
}
async function handler(req: Request) {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method === "GET") return await callback(req);
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  try {
    const user = await authenticatedUser(req);
    const body = await req.json();
    if (body.action === "connect") {
      return json({ authorization_url: await startOAuth(user.id, body.provider) });
    }
    if (body.action === "status") {
      const { data, error } = await db.from("calendar_provider_connections").select("provider,provider_email,connected_at,last_synced_at,last_sync_error").eq("user_id", user.id);
      if (error) throw error;
      const providers: any = { google: { connected: false }, outlook: { connected: false } };
      for (const row of data || []) providers[row.provider] = { ...row, connected: true };
      return json({ providers });
    }
    if (body.action === "sync" && ["google","outlook"].includes(body.provider)) {
      try { return json(await syncProvider(user.id, body.provider)); }
      catch (error) {
        await db.from("calendar_provider_connections").update({ last_sync_error: (error as Error).message }).eq("user_id", user.id).eq("provider", body.provider);
        throw error;
      }
    }
    return json({ error: "Unsupported calendar action." }, 400);
  } catch (error) {
    return json({ error: (error as Error).message || "Calendar integration failed." }, 400);
  }
}
Deno.serve(handler);
