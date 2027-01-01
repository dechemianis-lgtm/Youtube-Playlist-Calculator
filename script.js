const calculateBtn = document.getElementById("calculateBtn");
const addPlaylistBtn = document.getElementById("addPlaylistBtn");
const resetBtn = document.getElementById("resetBtn");
const extraPlaylists = document.getElementById("extraPlaylists");
const statusEl = document.getElementById("status");

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}
function playlistIdFromUrl(value) {
  let url;
  try { url = new URL(value); } catch { throw new Error("Enter a valid YouTube playlist URL."); }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (!["youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"].includes(host)) {
    throw new Error("Please use a link from youtube.com.");
  }
  const id = url.searchParams.get("list");
  if (!id || !/^[A-Za-z0-9_-]{10,}$/.test(id)) throw new Error("This link does not contain a valid playlist ID.");
  return id;
}
function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h + "h " + m + "m " + s + "s";
}
function addPlaylistField() {
  if (extraPlaylists.children.length >= 9) {
    setStatus("You can calculate up to 10 playlists at a time.", true);
    return;
  }
  const row = document.createElement("div");
  row.className = "extra-row";
  const input = document.createElement("input");
  input.type = "url";
  input.className = "extraPlaylist";
  input.placeholder = "Paste another YouTube playlist URL";
  input.setAttribute("aria-label", "Additional YouTube playlist URL");
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove-button";
  remove.textContent = "Remove";
  remove.addEventListener("click", () => row.remove());
  row.append(input, remove);
  extraPlaylists.append(row);
}
addPlaylistBtn.addEventListener("click", addPlaylistField);

calculateBtn.addEventListener("click", async () => {
  const values = [document.getElementById("playlistUrl").value, ...[...document.querySelectorAll(".extraPlaylist")].map(input => input.value)].map(value => value.trim()).filter(Boolean);
  if (!values.length) { setStatus("Paste at least one YouTube playlist URL to begin.", true); return; }
  let playlistIds;
  try {
    playlistIds = [...new Set(values.map(playlistIdFromUrl))];
  } catch (error) { setStatus(error.message, true); return; }
  calculateBtn.disabled = true;
  calculateBtn.textContent = "Calculating…";
  setStatus("Reading playlist videos and durations. This may take a moment.");
  document.getElementById("result").hidden = true;
  try {
    const response = await fetch("/api/playlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playlistIds })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "The calculation could not be completed. Please try again.");
    const totalSeconds = Number(data.totalSeconds);
    if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) throw new Error("No available videos with duration information were found.");
    const count = Number(data.videoCount) || 0;
    document.getElementById("videoCount").textContent = count.toLocaleString();
    document.getElementById("playlistCount").textContent = playlistIds.length;
    document.getElementById("totalDuration").textContent = formatDuration(totalSeconds);
    const speeds = [1, 1.25, 1.5, 1.75, 2];
    document.getElementById("speedRows").innerHTML = speeds.map(speed => {
      const watched = Math.floor(totalSeconds / speed);
      const saved = totalSeconds - watched;
      return "<tr><td>" + speed + "×</td><td>" + formatDuration(watched) + "</td><td>" + (speed === 1 ? "—" : formatDuration(saved)) + "</td></tr>";
    }).join("");
    document.getElementById("daysRows").innerHTML = [1, 2, 3, 4, 6, 8].map(hours => "<tr><td>" + hours + " hour" + (hours === 1 ? "" : "s") + " per day</td><td>" + Math.ceil(totalSeconds / (hours * 3600)).toLocaleString() + " days</td></tr>").join("");
    document.getElementById("result").hidden = false;
    setStatus("Calculation complete. " + (data.unavailableCount ? data.unavailableCount + " unavailable video(s) were skipped." : "All available video durations were included."));
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    calculateBtn.disabled = false;
    calculateBtn.textContent = "Calculate total length";
  }
});
resetBtn.addEventListener("click", () => {
  document.getElementById("playlistUrl").value = "";
  extraPlaylists.replaceChildren();
  document.getElementById("result").hidden = true;
  setStatus("");
  document.getElementById("playlistUrl").focus();
});