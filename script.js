const $ = id => document.getElementById(id);
const calculateBtn = $("calculateBtn");
const statusEl = $("status");
const extraPlaylists = $("extraPlaylists");

function setStatus(message, error = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", error);
}
function playlistIdFromUrl(value) {
  let url;
  try { url = new URL(value); } catch { throw new Error("Please paste a valid YouTube playlist link."); }
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (!["youtube.com", "m.youtube.com", "music.youtube.com"].includes(host)) {
    throw new Error("Please use a YouTube playlist URL.");
  }
  const id = url.searchParams.get("list");
  if (!id || !/^[A-Za-z0-9_-]{10,}$/.test(id)) {
    throw new Error("This link does not contain a valid playlist ID.");
  }
  return id;
}
function formatDuration(value) {
  const seconds = Math.max(0, Math.round(value));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  return [hours ? hours + "h" : "", minutes ? minutes + "m" : "", remainder + "s"].filter(Boolean).join(" ");
}
function addPlaylistField() {
  if (extraPlaylists.children.length >= 9) {
    setStatus("You can combine up to 10 playlists.", true);
    return;
  }
  const row = document.createElement("div");
  row.className = "extra-row";
  const input = document.createElement("input");
  input.type = "url";
  input.className = "extraPlaylist";
  input.placeholder = "Paste another playlist URL";
  input.setAttribute("aria-label", "Additional YouTube playlist URL");
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove-button";
  remove.textContent = "Remove";
  remove.addEventListener("click", () => row.remove());
  row.append(input, remove);
  extraPlaylists.append(row);
}
$("addPlaylistBtn").addEventListener("click", addPlaylistField);

$("pasteUrlBtn").addEventListener("click", async () => {
  const pasteBtn = $("pasteUrlBtn");
  try {
    const pastedText = await navigator.clipboard.readText();
    if (!pastedText) {
      setStatus("Your clipboard is empty.", true);
      return;
    }
    const field = $("playlistUrl");
    field.value = field.value.trim()
      ? field.value.trimEnd() + "\\n" + pastedText
      : pastedText;
    field.focus();
    setStatus("Playlist URL pasted.");
  } catch {
    setStatus("Clipboard access is unavailable. Click the URL field and press Ctrl+V.", true);
    $("playlistUrl").focus();
  }
});


const copySiteLinkBtn = $("copySiteLinkBtn");
copySiteLinkBtn.addEventListener("click", async () => {
  const shareStatus = $("shareStatus");
  try {
    await navigator.clipboard.writeText("https://www.playlistlengthpro.com/");
    shareStatus.textContent = "Website link copied.";
    copySiteLinkBtn.textContent = "Copied!";
    window.setTimeout(() => { copySiteLinkBtn.textContent = "Copy link"; }, 1800);
  } catch {
    shareStatus.textContent = "Could not copy the link. Please copy the site address from your browser.";
  }
});

function renderResult(data, playlistCount) {
  const total = Number(data.totalSeconds);
  const count = Number(data.videoCount) || 0;
  if (!Number.isSafeInteger(total) || total <= 0 || count <= 0) {
    throw new Error("No available videos with duration information were found.");
  }
  $("totalDuration").textContent = formatDuration(total);
  $("videoCount").textContent = count.toLocaleString();
  $("playlistCount").textContent = playlistCount;
  const unavailable = Number(data.unavailableCount) || 0;
  $("unavailableNote").textContent = unavailable
    ? unavailable.toLocaleString() + " unavailable video(s) could not be included."
    : "All video durations returned by YouTube were included.";
  const speeds = [1, 1.25, 1.5, 1.75, 2];
  $("speedRows").replaceChildren(...speeds.map(speed => {
    const row = document.createElement("tr");
    const watched = Math.round(total / speed);
    [speed + "×", formatDuration(watched), speed === 1 ? "—" : formatDuration(total - watched)]
      .forEach(value => { const cell = document.createElement("td"); cell.textContent = value; row.append(cell); });
    return row;
  }));
  $("daysRows").replaceChildren(...[1, 2, 3, 4, 6, 8].map(hours => {
    const row = document.createElement("tr");
    const values = [hours + (hours === 1 ? " hour" : " hours") + " per day", Math.ceil(total / (hours * 3600)) + " days"];
    values.forEach(value => { const cell = document.createElement("td"); cell.textContent = value; row.append(cell); });
    return row;
  }));
  $("result").hidden = false;
  $("result").scrollIntoView({ behavior: "smooth", block: "nearest" });
  $("copyResultBtn").onclick = async () => {
    const summary = "PlaylistLengthPro result\nTotal duration: " + formatDuration(total) +
      "\nAvailable videos: " + count + "\nPlaylists: " + playlistCount;
    try {
      await navigator.clipboard.writeText(summary);
      $("copyResultBtn").textContent = "Copied";
    } catch {
      $("copyResultBtn").textContent = "Copy unavailable";
    }
  };
}

calculateBtn.addEventListener("click", async () => {
  const values = [$("playlistUrl").value.split(/[\\r\\n]+/), ...[...document.querySelectorAll(".extraPlaylist")].map(input => input.value)]
    .flat().map(value => value.trim()).filter(Boolean);
  if (!values.length) {
    setStatus("Paste a YouTube playlist link to get started.", true);
    $("playlistUrl").focus();
    return;
  }
  let playlistIds;
  try {
    playlistIds = [...new Set(values.map(playlistIdFromUrl))];
  } catch (error) {
    setStatus(error.message, true);
    return;
  }
  calculateBtn.disabled = true;
  calculateBtn.textContent = "Calculating…";
  $("result").hidden = true;
  setStatus("Getting playlist information from YouTube…");
  try {
    const response = await fetch("/api/playlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playlistIds })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "The calculation failed. Please try again.");
    renderResult(data, playlistIds.length);
    setStatus("Calculation complete.");
  } catch (error) {
    setStatus(error.message || "Something went wrong. Please try again.", true);
  } finally {
    calculateBtn.disabled = false;
    calculateBtn.textContent = "Calculate length";
  }
});
$("playlistUrl").addEventListener("keydown", event => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) calculateBtn.click();
});
$("resetBtn").addEventListener("click", () => {
  $("playlistUrl").value = "";
  extraPlaylists.replaceChildren();
  $("result").hidden = true;
  $("copyResultBtn").textContent = "Copy result";
  setStatus("");
  $("playlistUrl").focus();
});