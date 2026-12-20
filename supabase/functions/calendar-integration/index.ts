    if (action === "get_preferences") {
      return await handleGetPreferences(user.id, origin);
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
      return json({ error: "The synchronization engine is the next implementation step. Your connection is safely stored." }, 501, origin);
    }

    return json({ error: "Unsupported calendar integration action." }, 400, origin);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Calendar integration failed.";
    const status = message.includes("sign in") || message.includes("session") ? 401 : 400;
    console.error("Calendar integration request failed:", message);
    return json({ error: message }, status, origin);
  }
});
