// script.js – NASA Space Explorer App

// ─── Space Facts ──────────────────────────────────────────────
const spaceFacts = [
  "The Sun accounts for about 99.86% of the total mass of our Solar System.",
  "A day on Venus is longer than a year on Venus — it takes 243 Earth days to rotate once, but only 225 days to orbit the Sun.",
  "Neutron stars can spin at up to 716 rotations per second.",
  "The footprints left by Apollo astronauts on the Moon will last for millions of years because there is no wind to erode them.",
  "One million Earths could fit inside the Sun.",
  "The Milky Way galaxy is about 100,000 light-years wide.",
  "There are more stars in the universe than grains of sand on all of Earth's beaches.",
  "Saturn's rings are made mostly of ice and rock, and are only about 30 feet (10 meters) thick on average.",
  "Light from the Sun takes about 8 minutes and 20 seconds to reach Earth.",
  "The largest volcano in our solar system, Olympus Mons on Mars, is nearly three times the height of Mount Everest.",
  "A year on Mercury is just 88 Earth days long.",
  "Jupiter's Great Red Spot is a storm that has been raging for at least 350 years.",
  "Pluto is smaller than the United States.",
  "The International Space Station travels at about 17,500 miles per hour and orbits Earth every 90 minutes.",
  "Space is completely silent — there is no medium for sound waves to travel through.",
  "The coldest known place in the universe is the Boomerang Nebula, at just one degree above absolute zero.",
  "Black holes can warp space and time so severely that even light cannot escape.",
  "The Voyager 1 spacecraft, launched in 1977, is the most distant human-made object from Earth.",
  "Water has been confirmed on the Moon — in the form of ice near the poles.",
  "A teaspoon of neutron star material would weigh about 10 million tons.",
];

function displayRandomFact() {
  const factText = document.getElementById("fact-text");
  if (!factText) return;
  const randomIndex = Math.floor(Math.random() * spaceFacts.length);
  factText.textContent = spaceFacts[randomIndex];
}

// ─── Date Utilities (mirrors dateRange.js) ────────────────────
const APOD_MIN_DATE = "1995-06-16";

function getTodayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

// ─── API ──────────────────────────────────────────────────────
// Use your own key at https://api.nasa.gov/ for higher rate limits.
const NASA_API_KEY = "DEMO_KEY";
const APOD_BASE_URL = "https://api.nasa.gov/planetary/apod";

async function fetchAPOD(startDate, endDate) {
  const url = `${APOD_BASE_URL}?api_key=${NASA_API_KEY}&start_date=${startDate}&end_date=${endDate}`;
  const response = await fetch(url);
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.msg || `API error ${response.status}`);
  }
  return response.json();
}

// ─── Gallery Rendering ────────────────────────────────────────
function buildGalleryItem(item) {
  const div = document.createElement("div");
  div.className = "gallery-item";
  div.setAttribute("role", "button");
  div.setAttribute("tabindex", "0");
  div.setAttribute("aria-label", `${item.title}, ${item.date}`);

  if (item.media_type === "video") {
    // Video entry: show a clickable play-card
    div.innerHTML = `
      <div class="video-thumb">
        <span class="play-icon">▶</span>
        <span>Video Entry</span>
      </div>
      <div class="item-info">
        <div class="item-title">${escapeHtml(item.title)}</div>
        <div class="item-date">${item.date}</div>
      </div>`;
  } else {
    // Image entry
    const imgUrl = item.url || item.hdurl;
    div.innerHTML = `
      <img src="${imgUrl}" alt="${escapeHtml(item.title)}" loading="lazy" />
      <div class="item-info">
        <div class="item-title">${escapeHtml(item.title)}</div>
        <div class="item-date">${item.date}</div>
      </div>`;
  }

  // Open modal on click or keyboard Enter/Space
  div.addEventListener("click", () => openModal(item));
  div.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openModal(item);
    }
  });

  return div;
}

function renderGallery(items) {
  const gallery = document.getElementById("gallery");
  gallery.innerHTML = "";
  items.forEach((item) => gallery.appendChild(buildGalleryItem(item)));
}

// ─── Modal ────────────────────────────────────────────────────
function openModal(item) {
  const overlay = document.getElementById("modal-overlay");
  const modalImage = document.getElementById("modal-image");
  const modalVideo = document.getElementById("modal-video");
  const modalTitle = document.getElementById("modal-title");
  const modalDate = document.getElementById("modal-date");
  const modalExplanation = document.getElementById("modal-explanation");

  modalTitle.textContent = item.title;
  modalDate.textContent = item.date;
  modalExplanation.textContent = item.explanation;

  if (item.media_type === "video") {
    // Embed YouTube or link out
    const embedUrl = getYouTubeEmbedUrl(item.url);
    if (embedUrl) {
      modalVideo.src = embedUrl;
      modalVideo.style.display = "block";
    } else {
      modalVideo.src = "";
      modalVideo.style.display = "none";
      modalExplanation.innerHTML =
        `<a href="${item.url}" target="_blank" rel="noopener noreferrer">▶ Watch Video</a><br><br>` +
        escapeHtml(item.explanation);
    }
    modalImage.style.display = "none";
  } else {
    modalImage.src = item.hdurl || item.url;
    modalImage.alt = item.title;
    modalImage.style.display = "block";
    modalVideo.style.display = "none";
    modalVideo.src = "";
  }

  overlay.classList.add("active");
  document.body.style.overflow = "hidden";

  // Focus the close button for accessibility
  document.getElementById("modal-close").focus();
}

function closeModal() {
  const overlay = document.getElementById("modal-overlay");
  const modalVideo = document.getElementById("modal-video");
  overlay.classList.remove("active");
  modalVideo.src = ""; // stop video playback
  document.body.style.overflow = "";
}

function getYouTubeEmbedUrl(url) {
  // Convert a YouTube watch URL to an embed URL
  try {
    const u = new URL(url);
    const isYouTube = u.hostname === "youtube.com" || u.hostname === "www.youtube.com";
    if (isYouTube && u.searchParams.get("v")) {
      return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
    }
    if (u.hostname === "youtu.be") {
      return `https://www.youtube.com/embed${u.pathname}`;
    }
    if (isYouTube && u.pathname.startsWith("/embed/")) {
      return url; // Already an embed URL
    }
  } catch (_) {
    // invalid URL
  }
  return null;
}

// ─── Helpers ──────────────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setStatus(msg, isError = false) {
  const el = document.getElementById("status-message");
  el.textContent = msg;
  el.className = isError ? "error" : "";
}

// ─── Main Fetch Handler ───────────────────────────────────────
async function handleFetch() {
  const startInput = document.getElementById("start-date");
  const endInput = document.getElementById("end-date");
  const btn = document.getElementById("fetch-btn");

  const startDate = startInput.value;
  const endDate = endInput.value;

  // Validate using dateRange.js helpers (globally available)
  const error = getDateRangeError(startDate, endDate);
  if (error) {
    setStatus(error, true);
    return;
  }

  // Show loading state
  btn.disabled = true;
  setStatus("🔄 Loading space photos…");
  document.getElementById("gallery").innerHTML = "";

  try {
    const items = await fetchAPOD(startDate, endDate);
    if (!items || items.length === 0) {
      setStatus("No images found for the selected date range.", true);
      return;
    }
    setStatus(""); // clear loading message
    renderGallery(items);
  } catch (err) {
    setStatus(`❌ ${err.message}`, true);
  } finally {
    btn.disabled = false;
  }
}

// ─── Init ─────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  // Set default date range: last 9 days (8 days ago through today = 9 total)
  const today = getTodayISO();
  const eightDaysAgo = new Date();
  eightDaysAgo.setDate(eightDaysAgo.getDate() - 8);
  const eightDaysAgoISO = eightDaysAgo.toISOString().slice(0, 10);

  const startInput = document.getElementById("start-date");
  const endInput = document.getElementById("end-date");
  startInput.value = eightDaysAgoISO;
  startInput.min = APOD_MIN_DATE;
  startInput.max = today;
  endInput.value = today;
  endInput.min = APOD_MIN_DATE;
  endInput.max = today;

  // Display a random space fact
  displayRandomFact();

  // Fetch button
  document.getElementById("fetch-btn").addEventListener("click", handleFetch);

  // Modal close handlers
  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("modal-overlay").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
});
