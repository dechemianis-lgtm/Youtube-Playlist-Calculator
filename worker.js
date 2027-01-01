const YOUTUBE_API = "https://www.googleapis.com/youtube/v3";
const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function parseDuration(value) {
  const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(value || "");
  if (!match) return null;
  return Number(match[1] || 0) * 86400
    + Number(match[2] || 0) * 3600
    + Number(match[3] || 0) * 60
    + Number(match[4] || 0);
}

async function youtubeRequest(endpoint, params, apiKey) {
  const url = new URL(YOUTUBE_API + "/" + endpoint);
  for (const [key, value] of Object.entries({ ...params, key: apiKey })) {
    url.searchParams.set(key, String(value));
  }
  const response = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(20000)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error) {
    const reason = data.error?.errors?.[0]?.reason;
    if (reason === "quotaExceeded" || reason === "dailyLimitExceeded") {
      throw new Error("The YouTube data request limit has been reached. Please try again later.");
    }
    if (reason === "playlistNotFound" || reason === "playlistItemsNotAccessible") {
      throw new Error("A playlist could not be accessed. Check that it is public and that its URL is correct.");
    }
    if (reason === "keyInvalid" || reason === "accessNotConfigured") {
      throw new Error("The calculator's YouTube API connection needs to be configured. Please contact the site owner.");
    }
    throw new Error("YouTube could not provide this information right now. Please check the link and try again.");
  }
  return data;
}

async function calculate(request, env) {
  if (request.method !== "POST") {
    return json({ error: "Use POST for playlist calculations." }, 405);
  }
  if (!env.YOUTUBE_API_KEY) {
    return json({ error: "The calculator's YouTube API connection is not configured yet." }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Please provide valid JSON containing playlist IDs." }, 400);
  }

  const ids = Array.isArray(body?.playlistIds) ? [...new Set(body.playlistIds)] : [];
  if (!ids.length || ids.length > 10 || ids.some(id =>
    typeof id !== "string" || !/^[A-Za-z0-9_-]{10,}$/.test(id)
  )) {
    return json({ error: "Please provide between 1 and 10 valid YouTube playlist IDs." }, 400);
  }

  try {
    const videoIds = new Set();
    for (const playlistId of ids) {
      let pageToken = "";
      let pages = 0;
      do {
        const params = { part: "contentDetails", maxResults: 50, playlistId };
        if (pageToken) params.pageToken = pageToken;
        const data = await youtubeRequest("playlistItems", params, env.YOUTUBE_API_KEY);
        for (const item of data.items || []) {
          if (item.contentDetails?.videoId) videoIds.add(item.contentDetails.videoId);
        }
        pageToken = data.nextPageToken || "";
        pages++;
        if (pages > 100) {
          throw new Error("This playlist is too large to calculate in one request.");
        }
      } while (pageToken);
    }

    if (!videoIds.size) {
      return json({ videoCount: 0, totalSeconds: 0, unavailableCount: 0 });
    }

    const allIds = [...videoIds];
    let totalSeconds = 0;
    let availableCount = 0;
    for (let i = 0; i < allIds.length; i += 50) {
      const data = await youtubeRequest("videos", {
        part: "contentDetails",
        id: allIds.slice(i, i + 50).join(",")
      }, env.YOUTUBE_API_KEY);

      for (const item of data.items || []) {
        const duration = parseDuration(item.contentDetails?.duration);
        if (duration === null) continue;
        totalSeconds += duration;
        availableCount++;
      }
    }

    return json({
      videoCount: availableCount,
      totalSeconds,
      unavailableCount: Math.max(0, allIds.length - availableCount)
    });
  } catch (error) {
    const message = error?.name === "TimeoutError"
      ? "YouTube took too long to respond. Please try again."
      : error.message || "An unexpected error occurred while calculating this playlist.";
    return json({ error: message }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") {
      return json({
        ok: true,
        youtubeApiKeyConfigured: Boolean(env?.YOUTUBE_API_KEY),
        assetsConfigured: Boolean(env?.ASSETS)
      });
    }
    if (url.pathname === "/api/playlist") {
      return calculate(request, env);
    }
    if (!env?.ASSETS || typeof env.ASSETS.fetch !== "function") {
      return new Response("Site assets are not available in this Worker environment.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
      });
    }
    return env.ASSETS.fetch(request);
  }
};
