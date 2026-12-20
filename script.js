const calculateBtn = document.getElementById(“calculateBtn”);
const addPlaylistBtn = document.getElementById(“addPlaylistBtn”);
const resetBtn = document.getElementById(“resetBtn”);

console.log(“JavaScript fonctionne”);

// AJOUTER UNE PLAYLIST
addPlaylistBtn.addEventListener(“click”, function () {
const container = document.createElement(“div”);
container.className = “playlist-row”;

const newInput = document.createElement("input");
newInput.type = "text";
newInput.placeholder = "Paste another YouTube playlist link";
newInput.className = "extraPlaylist";
const deleteBtn = document.createElement("button");
deleteBtn.type = "button";
deleteBtn.textContent = "🗑️";
deleteBtn.addEventListener("click", function () {
    container.remove();
});
container.appendChild(newInput);
container.appendChild(deleteBtn);
addPlaylistBtn.before(container);

});

// RESET CALCULATOR
resetBtn.addEventListener(“click”, function () {
window.location.reload();
});

// CALCULER LES PLAYLISTS
calculateBtn.addEventListener(“click”, async function () {

const playlistInputs = document.querySelectorAll(
    "#playlistUrl, .extraPlaylist"
);
const playlistIds = [];
for (const input of playlistInputs) {
    const playlistUrl = input.value.trim();
    if (!playlistUrl) continue;
    try {
        const playlistId = new URL(playlistUrl).searchParams.get("list");
        if (!playlistId) {
            throw new Error("Invalid playlist link.");
        }
        playlistIds.push(playlistId);
    } catch (error) {
        alert("Invalid YouTube playlist link.");
        return;
    }
}
if (playlistIds.length === 0) {
    alert("Enter at least one playlist.");
    return;
}
// Conserve ici ta configuration API existante.
const apiKey = "AIzaSyCvBynbgBOuECqzC7YScNK4gs4nny64qcE";

calculateBtn.disabled = true;
calculateBtn.textContent = "Calculating...";
try {
    let videoIds = [];
    // PARCOURIR CHAQUE PLAYLIST
    for (const playlistId of playlistIds) {
        let nextPageToken = "";
        do {
            let url =
                https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId=${playlistId}&key=${apiKey};
            if (nextPageToken) {
                url += &pageToken=${nextPageToken};
            }
            const response = await fetch(url);
            const data = await response.json();
            if (data.error) {
                throw new Error(data.error.message);
            }
            videoIds.push(
                ...data.items.map(item =>
                    item.contentDetails.videoId
                )
            );
            nextPageToken = data.nextPageToken || "";
        } while (nextPageToken);
    }
    // SUPPRIMER LES DOUBLONS
    videoIds = [...new Set(videoIds)];
    if (videoIds.length === 0) {
        throw new Error("No videos found.");
    }
    // RÉCUPÉRER LES DURÉES
    let totalSeconds = 0;
    for (let i = 0; i < videoIds.length; i += 50) {
        const ids = videoIds.slice(i, i + 50).join(",");
        const videosUrl =
            https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${ids}&key=${apiKey};
        const response = await fetch(videosUrl);
        const data = await response.json();
        if (data.error) {
            throw new Error(data.error.message);
        }
        data.items.forEach(video => {
            totalSeconds += parseDuration(
                video.contentDetails.duration
            );
        });
    }
    // DURÉE TOTALE
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    document.getElementById("videoCount").textContent =
        videoIds.length;
    document.getElementById("totalDuration").textContent =
        ${hours}h ${minutes}m ${seconds}s;
    // VITESSES DE LECTURE
    function formatSpeed(speed) {
        const newTotal = Math.floor(totalSeconds / speed);
        const h = Math.floor(newTotal / 3600);
        const m = Math.floor((newTotal % 3600) / 60);
        const s = newTotal % 60;
        return ${h}h ${m}m ${s}s;
    }
    document.getElementById("speed125").textContent =
        formatSpeed(1.25);
    document.getElementById("speed150").textContent =
        formatSpeed(1.5);
    document.getElementById("speed175").textContent =
        formatSpeed(1.75);
    document.getElementById("speed200").textContent =
        formatSpeed(2);
    // OBJECTIFS DE MONÉTISATION
    const totalHours = totalSeconds / 3600;
    const remaining3000 = Math.max(0, 3000 - totalHours);
    const remaining4000 = Math.max(0, 4000 - totalHours);
    document.getElementById("remaining3000").textContent =
        remaining3000.toFixed(1);
    document.getElementById("progress3000").textContent =
        Math.min(100, (totalHours / 3000) * 100).toFixed(1);
    document.getElementById("remaining4000").textContent =
        remaining4000.toFixed(1);
    document.getElementById("progress4000").textContent =
        Math.min(100, (totalHours / 4000) * 100).toFixed(1);
    // JOURS DE VISIONNAGE
    document.getElementById("days2").textContent =
        Math.ceil(totalSeconds / (2 * 3600));
    document.getElementById("days4").textContent =
        Math.ceil(totalSeconds / (4 * 3600));
    document.getElementById("days6").textContent =
        Math.ceil(totalSeconds / (6 * 3600));
    document.getElementById("days8").textContent =
        Math.ceil(totalSeconds / (8 * 3600));
    document.getElementById("result").style.display = "block";
} catch (error) {
    alert("Error: " + error.message);
} finally {
    calculateBtn.disabled = false;
    calculateBtn.textContent = "Calculate Duration";
}

});

// CONVERTIR LA DURÉE YOUTUBE EN SECONDES
function parseDuration(duration) {

const match = duration.match(
    /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/
);
if (!match) return 0;
return (
    Number(match[1] || 0) * 3600 +
    Number(match[2] || 0) * 60 +
    Number(match[3] || 0)
);

}
www.googleapis.com
googleapis.com
Vous avez envoyé
const calculateBtn = document.getElementById("calculateBtn");
const addPlaylistBtn = document.getElementById("addPlaylistBtn");
const resetBtn = document.getElementById("resetBtn");

console.log("JavaScript fonctionne");

// AJOUTER UNE PLAYLIST
addPlaylistBtn.addEventListener("click", function () {
    const container = document.createElement("div");
    container.className = "playlist-row";

    const newInput = document.createElement("input");
    newInput.type = "text";
    newInput.placeholder = "Paste another YouTube playlist link";
    newInput.className = "extraPlaylist";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "🗑️";

    deleteBtn.addEventListener("click", function () {
        container.remove();
    });

    container.appendChild(newInput);
    container.appendChild(deleteBtn);

    addPlaylistBtn.before(container);
});

// RESET CALCULATOR
resetBtn.addEventListener("click", function () {
    document.getElementById("playlistUrl").value = "";

    document.querySelectorAll(".extraPlaylist").forEach(input => {
        input.parentElement.remove();
    });

    document.getElementById("videoCount").textContent = "0";
    document.getElementById("totalDuration").textContent = "00:00:00";

    document.getElementById("remaining3000").textContent = "3000";
    document.getElementById("progress3000").textContent = "0";

    document.getElementById("remaining4000").textContent = "4000";
    document.getElementById("progress4000").textContent = "0";

    ["days2", "days4", "days6", "days8"].forEach(id => {
        document.getElementById(id).textContent = "0";
    });

    ["speed125", "speed150", "speed175", "speed200"].forEach(id => {
        document.getElementById(id).textContent = "00:00:00";
    });
});

// CALCULER LES PLAYLISTS
calculateBtn.addEventListener("click", async function () {

    const playlistInputs = document.querySelectorAll(
        "#playlistUrl, .extraPlaylist"
    );

    const playlistIds = [];

    for (const input of playlistInputs) {
        const playlistUrl = input.value.trim();

        if (!playlistUrl) continue;

        try {
            const playlistId = new URL(playlistUrl).searchParams.get("list");

            if (!playlistId) {
                throw new Error("Invalid playlist link.");
            }

            playlistIds.push(playlistId);

        } catch (error) {
            alert("Invalid YouTube playlist link.");
            return;
        }
    }

    if (playlistIds.length === 0) {
        alert("Enter at least one playlist.");
        return;
    }

    const apiKey = "YOUR_EXISTING_API_KEY";

    calculateBtn.disabled = true;
    calculateBtn.textContent = "Calculating...";

    try {

        let videoIds = [];

        for (const playlistId of playlistIds) {

            let nextPageToken = "";

            do {

                let url =
                    https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId=${playlistId}&key=${apiKey};

                if (nextPageToken) {
                    url += &pageToken=${nextPageToken};
                }

                const response = await fetch(url);
                const data = await response.json();

                if (data.error) {
                    throw new Error(data.error.message);
                }

                videoIds.push(
                    ...data.items.map(item =>
                        item.contentDetails.videoId
                    )
                );

                nextPageToken = data.nextPageToken || "";

            } while (nextPageToken);
        }

        videoIds = [...new Set(videoIds)];

        if (videoIds.length === 0) {
            throw new Error("No videos found.");
        }

        let totalSeconds = 0;

        for (let i = 0; i < videoIds.length; i += 50) {

            const ids = videoIds.slice(i, i + 50).join(",");

            const videosUrl =
                https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${ids}&key=${apiKey};

            const response = await fetch(videosUrl);
            const data = await response.json();

            if (data.error) {
                throw new Error(data.error.message);
            }

            data.items.forEach(video => {
                totalSeconds += parseDuration(
                    video.contentDetails.duration
                );
            });
        }

        // DURÉE TOTALE
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        document.getElementById("videoCount").textContent =
            videoIds.length;

        document.getElementById("totalDuration").textContent =
            ${hours}h ${minutes}m ${seconds}s;

        // VITESSES DE LECTURE
        function formatSpeed(speed) {

            const newTotal = Math.floor(totalSeconds / speed);

            const h = Math.floor(newTotal / 3600);
            const m = Math.floor((newTotal % 3600) / 60);
            const s = newTotal % 60;

            return ${h}h ${m}m ${s}s;
        }

        document.getElementById("speed125").textContent =
            formatSpeed(1.25);

        document.getElementById("speed150").textContent =
            formatSpeed(1.5);

        document.getElementById("speed175").textContent =
            formatSpeed(1.75);

        document.getElementById("speed200").textContent =
            formatSpeed(2);

        // OBJECTIFS DE MONÉTISATION
        const totalHours = totalSeconds / 3600;

        const remaining3000 = Math.max(0, 3000 - totalHours);
        const remaining4000 = Math.max(0, 4000 - totalHours);

        document.getElementById("remaining3000").textContent =
            remaining3000.toFixed(1);

        document.getElementById("progress3000").textContent =
            Math.min(100, (totalHours / 3000) * 100).toFixed(1);

        document.getElementById("remaining4000").textContent =
            remaining4000.toFixed(1);

        document.getElementById("progress4000").textContent =
            Math.min(100, (totalHours / 4000) * 100).toFixed(1);

        // JOURS DE VISIONNAGE
        document.getElementById("days2").textContent =
            Math.ceil(totalSeconds / (2 * 3600));

        document.getElementById("days4").textContent =
            Math.ceil(totalSeconds / (4 * 3600));

        document.getElementById("days6").textContent =
            Math.ceil(totalSeconds / (6 * 3600));

        document.getElementById("days8").textContent =
            Math.ceil(totalSeconds / (8 * 3600));

        document.getElementById("result").style.display = "block";

    } catch (error) {

        alert("Error: " + error.message);

    } finally {

        calculateBtn.disabled = false;
        calculateBtn.textContent = "Calculate Duration";
    }
});

// CONVERTIR LA DURÉE YOUTUBE EN SECONDES
function parseDuration(duration) {

    const match = duration.match(
        /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/
    );

    if (!match) return 0;

    return (
        Number(match[1] || 0) * 3600 +
        Number(match[2] || 0) * 60 +
        Number(match[3] || 0)
    );
}
