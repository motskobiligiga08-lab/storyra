
/* ==========================================
   STORYRA — APPLICATION ENGINE
   Reading, library, search and audio interface
   ========================================== */

"use strict";

// STORY COLLECTION
// These are original demonstration texts, not published books
// or actual audio recordings.

const stories = [
  {
    id: 1,
    title: "The Last Kingdom",
    genre: "fantasy",
    description: "Fantasy · Adventure",
    body: `The Last Kingdom

Beyond the mountains, where the morning mist covered the valleys, there was a kingdom that had not seen peace for a hundred years.

Its people had forgotten what it meant to live without fear. Yet an old legend promised that one day, someone from an ordinary village would change their destiny.

Elias had never believed in legends. He was a young mapmaker who preferred quiet roads and simple days.

But one morning, a mysterious letter arrived at his door. It contained only three words:

"The journey begins."

By sunset, Elias was already walking toward the mountains.

He did not know what waited beyond them. He only knew that turning back would change nothing.`
  },
  {
    id: 2,
    title: "Letters to Tomorrow",
    genre: "romance",
    description: "Romance · Fiction",
    body: `Letters to Tomorrow

Every Sunday, Emma wrote a letter that she never sent.

She wrote about ordinary things: the rain outside her window, the little coffee shop on the corner, and the songs that reminded her of another time.

She kept every letter in a wooden box.

One evening, while looking for an old photograph, she discovered a letter she had never written.

It was addressed to her.

The handwriting was familiar, but the date was ten years in the future.

Inside was a simple message:

"Do not be afraid of the life you have not lived yet."

Emma read it twice.

Then, for the first time in many years, she decided to write a letter that she would actually send.`
  },
  {
    id: 3,
    title: "The Hidden Truth",
    genre: "mystery",
    description: "Mystery · Thriller",
    body: `The Hidden Truth

The old house at the end of the street had been empty for twenty years.

At least, that was what everyone believed.

Daniel noticed the light first. Every night, at exactly the same hour, a small window on the second floor became illuminated.

One evening, curiosity finally overcame fear.

He walked toward the house and found the front door slightly open.

Inside, everything was covered in dust except for one table.

On the table lay a photograph of Daniel's family.

It was dated thirty years before he was born.

On its back, someone had written:

"Ask your father about the winter of 1986."

Daniel suddenly understood that the mystery was not about the house.

It was about his own family.`
  },
  {
    id: 4,
    title: "A Better You",
    genre: "personal development",
    description: "Personal Growth",
    body: `A Better You

Change does not always begin with a dramatic decision.

Sometimes it begins with a quiet morning, a glass of water, or a few minutes spent thinking about what really matters.

We often imagine that becoming better requires becoming someone completely different.

But growth is not about rejecting who you are.

It is about understanding yourself more clearly, learning from your experiences, and making small choices that move you toward the life you want.

You do not need to fix everything today.

Choose one useful action.

Give it your attention.

And tomorrow, begin again.

Progress is not always visible, but every honest step counts.`
  }
];

// APPLICATION STATE

let currentStory = null;
let isPlaying = false;
let activeFilter = "all";
let readerElement = null;

// STORAGE

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (error) {
    console.warn("Storyra storage unavailable:", error);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn("Storyra could not save data:", error);
    return false;
  }
}

function getFavorites() {
  const value = readStorage("storyra_favorites", []);

  return Array.isArray(value)
    ? value.filter(id => stories.some(story => story.id === id))
    : [];
}

function getReadingProgress() {
  const value = readStorage("storyra_reading_progress", {});

  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : {};
}

// SEARCH

function searchStories() {
  const input = document.getElementById("searchInput");
  const query = input.value.toLowerCase().trim();

  document.querySelectorAll(".story-card").forEach(card => {
    const searchableText = (card.dataset.search || "").toLowerCase();

    const matchesSearch = searchableText.includes(query);

    const matchesFilter =
      activeFilter === "all" ||
      searchableText.includes(activeFilter);

    card.style.display =
      matchesSearch && matchesFilter ? "" : "none";
  });
}

document.getElementById("searchInput").addEventListener(
  "input",
  searchStories
);

// CATEGORY FILTERS

function filterStories(category) {
  activeFilter = category;

  document.getElementById("searchInput").value = "";

  searchStories();

  document.getElementById("explore").scrollIntoView({
    behavior: "smooth"
  });
}

// FAVORITES

function toggleFavorite(id) {
  let favorites = getFavorites();

  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
  } else {
    favorites.push(id);
  }

  const saved = writeStorage("storyra_favorites", favorites);

  if (!saved) {
    alert("Your browser could not save this favorite. Please check storage settings.");
  }

  updateFavoriteButtons();
  renderLibrary();
}

function updateFavoriteButtons() {
  const favorites = getFavorites();

  document.querySelectorAll(".story-card").forEach(card => {
    const story = stories.find(item =>
      (card.dataset.search || "").includes(item.title.toLowerCase())
    );

    if (!story) return;

    const button = card.querySelector(".favorite-button");

    if (!button) return;

    const isFavorite = favorites.includes(story.id);

    button.textContent = isFavorite ? "♥" : "♡";
    button.classList.toggle("is-favorite", isFavorite);
    button.setAttribute(
      "aria-label",
      isFavorite ? "Remove from favorites" : "Add to favorites"
    );
  });
}

function addFavoriteButtons() {
  document.querySelectorAll(".story-card").forEach(card => {
    const story = stories.find(item =>
      (card.dataset.search || "").includes(item.title.toLowerCase())
    );

    if (!story || card.querySelector(".favorite-button")) return;

    const button = document.createElement("button");

    button.type = "button";
    button.className = "favorite-button";
    button.addEventListener("click", () => toggleFavorite(story.id));

    card.insertBefore(button, card.querySelector("h3"));
  });

  updateFavoriteButtons();
}

// READING EXPERIENCE

function createReader() {
  if (readerElement) return;

  const style = document.createElement("style");

  style.textContent = `
    .storyra-reader-overlay {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background: rgba(12, 13, 22, 0.88);
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
    }

    .storyra-reader {
      width: 100%;
      max-width: 760px;
      max-height: 90vh;
      overflow-y: auto;
      background: #faf9f6;
      color: #25242a;
      border-radius: 16px;
      padding: 36px;
      position: relative;
      box-shadow: 0 20px 80px rgba(0,0,0,.35);
    }

    .storyra-reader-close {
      position: sticky;
      top: 0;
      float: right;
      border: 0;
      border-radius: 50%;
      width: 38px;
      height: 38px;
      cursor: pointer;
      background: #e9e6e0;
      color: #25242a;
      font-size: 22px;
    }

    .storyra-reader-genre {
      color: #88775f;
      text-transform: uppercase;
      letter-spacing: 2px;
      font-size: 11px;
      margin-top: 30px;
    }

    .storyra-reader h2 {
      font-family: Georgia, serif;
      font-size: clamp(28px, 5vw, 42px);
      margin: 12px 0 24px;
    }

    .storyra-reader-body {
      font-family: Georgia, serif;
      font-size: 18px;
      line-height: 1.95;
      white-space: pre-line;
    }

    .storyra-reader-progress {
      height: 4px;
      background: #e4e0d8;
      margin-top: 28px;
      border-radius: 5px;
      overflow: hidden;
    }

    .storyra-reader-progress span {
      display: block;
      height: 100%;
      width: 0;
      background: #9a805b;
    }

    @media(max-width:600px) {
      .storyra-reader-overlay {
        padding: 8px;
      }

      .storyra-reader {
        padding: 24px 20px;
        max-height: 95vh;
      }

      .storyra-reader-body {
        font-size: 17px;
      }
    }
  `;

  document.head.appendChild(style);

  readerElement = document.createElement("div");
  readerElement.className = "storyra-reader-overlay";
  readerElement.hidden = true;

  readerElement.innerHTML = `
    <article class="storyra-reader" role="dialog"
      aria-modal="true" aria-labelledby="readerTitle">
      <button class="storyra-reader-close" type="button"
        aria-label="Close reader">×</button>
      <div class="storyra-reader-genre" id="readerGenre"></div>
      <h2 id="readerTitle"></h2>
      <div class="storyra-reader-body" id="readerBody"></div>
      <div class="storyra-reader-progress">
        <span id="readerProgressBar"></span>
      </div>
      <p id="readerProgressText">Reading progress: 0%</p>
    </article>
  `;

  document.body.appendChild(readerElement);

  readerElement.querySelector(".storyra-reader-close")
    .addEventListener("click", closeReader);

  readerElement.addEventListener("click", event => {
    if (event.target === readerElement) closeReader();
  });

  const reader = readerElement.querySelector(".storyra-reader");

  reader.addEventListener("scroll", () => {
    if (!currentStory || readerElement.hidden) return;

    const available = reader.scrollHeight - reader.clientHeight;

    const percentage = available > 0
      ? Math.round((reader.scrollTop / available) * 100)
      : 100;

    saveReadingProgress(currentStory.id, percentage);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !readerElement.hidden) {
      closeReader();
    }
  });
}

function openStory(id) {
  const story = stories.find(item => item.id === id);

  if (!story) return;

  createReader();

  currentStory = story;

  document.getElementById("readerTitle").textContent = story.title;
  document.getElementById("readerGenre").textContent = story.description;
  document.getElementById("readerBody").textContent = story.body;

  const progress = getReadingProgress();
  const percentage = Number(progress[id]) || 0;

  document.getElementById("readerProgressBar").style.width =
    percentage + "%";

  document.getElementById("readerProgressText").textContent =
    "Reading progress: " + percentage + "%";

  readerElement.hidden = false;
  document.body.style.overflow = "hidden";

  renderContinueListening();
}

function closeReader() {
  if (!readerElement) return;

  readerElement.hidden = true;
  document.body.style.overflow = "";
}

function saveReadingProgress(id, percentage) {
  const progress = getReadingProgress();

  progress[id] = Math.max(0, Math.min(100, percentage));

  writeStorage("storyra_reading_progress", progress);

  document.getElementById("readerProgressBar").style.width =
    progress[id] + "%";

  document.getElementById("readerProgressText").textContent =
    "Reading progress: " + progress[id] + "%";

  renderContinueListening();
}

// ADD READ BUTTONS

function addReadButtons() {
  document.querySelectorAll(".story-card").forEach(card => {
    const story = stories.find(item =>
      (card.dataset.search || "").includes(item.title.toLowerCase())
    );

    if (!story || card.querySelector(".read-story-button")) return;

    const button = document.createElement("button");

    button.type = "button";
    button.className = "read-story-button";
    button.textContent = "Read story";
    button.addEventListener("click", () => openStory(story.id));

    card.appendChild(button);
  });
}

// LIBRARY

function renderLibrary() {
  const container = document.getElementById("libraryContent");
  const favorites = getFavorites();

  const savedStories = stories.filter(story =>
    favorites.includes(story.id)
  );

  container.replaceChildren();

  if (savedStories.length === 0) {
    container.className = "library-empty";
    container.textContent = "♡";

    const message = document.createElement("p");
    message.textContent = "Your personal story collection will appear here.";

    container.appendChild(message);
    return;
  }

  container.className = "library-grid";

  savedStories.forEach(story => {
    const item = document.createElement("div");
    item.className = "library-item";

    const info = document.createElement("div");
    info.className = "library-item-info";

    const title = document.createElement("strong");
    title.textContent = story.title;

    const description = document.createElement("small");
    description.textContent = story.description;

    info.append(title, description);

    const readButton = document.createElement("button");
    readButton.type = "button";
    readButton.textContent = "Read";
    readButton.addEventListener("click", () => openStory(story.id));

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "♥";
    removeButton.setAttribute("aria-label", "Remove from favorites");
    removeButton.addEventListener("click", () => toggleFavorite(story.id));

    item.append(info, readButton, removeButton);
    container.appendChild(item);
  });
}

// CONTINUE READING

function renderContinueListening() {
  const progress = getReadingProgress();

  const recentStory = stories.find(story =>
    Object.prototype.hasOwnProperty.call(progress, story.id)
  );

  const heading = document.querySelector(".continue-info h3");
  const description = document.querySelector(".continue-info p");
  const sampleLabel = document.querySelector(".continue-info small");

  if (!heading || !description || !sampleLabel) return;

  if (recentStory) {
    heading.textContent = recentStory.title;
    description.textContent = "Continue reading your saved progress.";
    sampleLabel.textContent =
      "Reading progress · " + (Number(progress[recentStory.id]) || 0) + "%";

    let button = document.getElementById("continueReadButton");

    if (!button) {
      button = document.createElement("button");
      button.id = "continueReadButton";
      button.type = "button";
      button.className = "read-story-button";
      document.querySelector(".continue-info").appendChild(button);
    }

    button.textContent = "Continue reading";
    button.onclick = () => openStory(recentStory.id);
  }
}

// AUDIO INTERFACE
// No actual audio recordings are connected yet.

function playStory(title) {
  currentStory = stories.find(story => story.title === title) || null;
  isPlaying = false;

  document.getElementById("playerTitle").textContent =
    currentStory ? currentStory.title : title;

  document.getElementById("playControl").textContent = "▶";

  document.getElementById("playerStatus").textContent =
    "Audio recording not available yet";

  alert("This story does not have an audio recording yet. You can read its demonstration text using the Read story button.");
}

function togglePlayback() {
  document.getElementById("playerStatus").textContent =
    "Audio recordings are coming soon. No audio is playing.";

  isPlaying = false;

  document.getElementById("playControl").textContent = "▶";
}

function stopStory() {
  isPlaying = false;
  currentStory = null;

  document.getElementById("playerTitle").textContent =
    "Choose a story";

  document.getElementById("playControl").textContent = "▶";

  document.getElementById("playerStatus").textContent =
    "Ready to listen";
}

// INITIALIZATION

function initializeStoryra() {
  addFavoriteButtons();
  addReadButtons();
  renderLibrary();
  renderContinueListening();

  console.log("Storyra initialized successfully.");
}

document.addEventListener("DOMContentLoaded", initializeStoryra);
