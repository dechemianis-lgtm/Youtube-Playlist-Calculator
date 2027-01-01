const YOUTUBE_API = "https://www.googleapis.com/youtube/v3";
module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST for playlist calculations." });
  }
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "The calculator is temporarily unavailable. Please try again later." });
  const ids = Array.isArray(req.body?.playlistIds) ? [...new Set(req.body.playlistIds)] : [];
  if (!ids.length || ids.length > 10 || ids.some(id => typeof id !== "string" || !/^[A-Za-z0-9_-]{10,}$/.test(id))) {
    return res.status(400).json({ error: "Please provide between 1 and 10 valid YouTube playlist IDs." });
  }
  try {
    const videoIds = new Set();
    for (const playlistId of ids) {
      let pageToken = "";
      let pages = 0;
      do {
        const url = new URL(YOUTUBE_API + "/playlistItems");
        url.search = new URLSearchParams({ part: "contentDetails", maxResults: "50", playlistId, key: apiKey }).toString();
        if (pageToken) url.searchParams.set("pageToken", pageToken);
        const response = await fetch(url);
        const data = await response.json();
        if (!response.ok || data.error) {
          const reason = data.error?.errors?.[0]?.reason;
          if (reason === "playlistNotFound" || reason === "playlistItemsNotAccessible") throw new Error("A playlist could not be accessed. Check that it is public and that its URL is correct.");
          if (reason === "quotaExceeded") throw new Error("The YouTube data request limit has been reached. Please try again later.");
          throw new Error("YouTube could not provide this playlist right now. Please check the link and try again.");
        }
        for (const item of data.items || []) if (item.contentDetails?.videoId) videoIds.add(item.contentDetails.videoId);
        pageToken = data.nextPageToken || "";
        pages++;
        if (pages > 100) throw new Error("This playlist is too large to calculate in one request.");
      } while (pageToken);
    }
    if (!videoIds.size) return res.status(200).json({ videoCount: 0, totalSeconds: 0, unavailableCount: 0 });
    const allIds = [...videoIds];
    let totalSeconds = 0;
    let availableCount = 0;
    for (let i = 0; i < allIds.length; i += 50) {
      const url = new URL(YOUTUBE_API + "/videos");
      url.search = new URLSearchParams({ part: "contentDetails", id: allIds.slice(i, i + 50).join(","), key: apiKey }).toString();
      const response = await fetch(url);
      const data = await response.json();
      if (!response.ok || data.error) throw new Error("Video durations could not be retrieved. Please try again later.");
      for (const item of data.items || []) {
        const match = (item.contentDetails?.duration || "").match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
        if (!match) continue;
        totalSeconds += Number(match[1] || 0) * 3600 + Number(match[2] || 0) * 60 + Number(match[3] || 0);
        availableCount++;
      }
    }
    return res.status(200).json({ videoCount: availableCount, totalSeconds, unavailableCount: Math.max(0, allIds.length - availableCount) });
  } catch (error) {
    return res.status(502).json({ error: error.message || "An unexpected error occurred while calculating this playlist." });
  }
};