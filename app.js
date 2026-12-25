
/* ==========================================
   STORYRA — APPLICATION ENGINE
   ========================================== */

"use strict";

// STORY COLLECTION
// These are demo entries, not actual recordings.

const stories = [
  {
    id: 1,
    title: "The Last Kingdom",
    genre: "fantasy",
    description: "Fantasy · Adventure"
  },
  {
    id: 2,
    title: "Letters to Tomorrow",
    genre: "romance",
    description: "Romance · Fiction"
  },
  {
    id: 3,
    title: "The Hidden Truth",
    genre: "mystery",
    description: "Mystery · Thriller"
  },
  {
    id: 4,
    title: "A Better You",
    genre: "personal development",
    description: "Personal Growth"
  }
];

let currentStory = null;
let isPlaying = false;
let activeFilter = "all";

// STORAGE
function getFavorites() {
  try {
    return JSON.parse(
      localStorage.getItem("storyra_favorites") || "[]"
    );
  } catch {
    return [];
  }
}

function saveFavorites(favorites) {
  localStorage.setItem(
    "storyra_favorites",
    JSON.stringify(favorites)
  );
}

// PLAYBACK INTERFACE
// Real audio playback will be connected when licensed
// audio files are added.

function playStory(title) {
  currentStory = title;
  isPlaying = true;

  document.getElementById("playerTitle").textContent = title;
  document.getElementById("playControl").textContent = "Ⅱ";
  document.getElementById("playerStatus").textContent =
    "Preview selected — audio coming soon";

  renderContinueListening();
}

function togglePlayback() {
  if (!currentStory) {
    playStory("The Quiet Hours");
    return;
  }

  isPlaying = !isPlaying;

  document.getElementById("playControl").textContent =
    isPlaying ? "Ⅱ" : "▶";

  document.getElementById("playerStatus").textContent =
    isPlaying ? "Preview selected — audio coming soon" : "Paused";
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

// SEARCH
function searchStories() {
  const searchInput = document.getElementById("searchInput");
  const query = searchInput.value.toLowerCase().trim();

  const cards = document.querySelectorAll(".story-card");

  cards.forEach(card => {
    const searchableText = card.dataset.search.toLowerCase();

    const matchesSearch = searchableText.includes(query);

    const matchesFilter =
      activeFilter === "all" ||
      searchableText.includes(activeFilter);

    card.style.display =
      matchesSearch && matchesFilter ? "" : "none";
  });
}

document
  .getElementById("searchInput")
  .addEventListener("input", searchStories);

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

  saveFavorites(favorites);
  renderLibrary();
}

// ADD FAVORITE BUTTONS
function addFavoriteButtons() {
  document.querySelectorAll(".story-card").forEach(card => {
    const story = stories.find(item =>
      card.dataset.search.includes(
        item.title.toLowerCase()
      )
    );

    if (!story || card.querySelector(".favorite-button")) {
      return;
    }

    const button = document.createElement("button");

    button.className = "favorite-button";
    button.type = "button";
    button.textContent = "♡";
    button.setAttribute("aria-label", "Add to favorites");

    button.addEventListener("click", () => {
      toggleFavorite(story.id);
    });

    const favorites = getFavorites();

    if (favorites.includes(story.id)) {
      button.classList.add("is-favorite");
      button.textContent = "♥";
    }

    card.insertBefore(button, card.querySelector("h3"));
  });
}

// LIBRARY
function renderLibrary() {
  const container = document.getElementById("libraryContent");
  const favorites = getFavorites();

  const savedStories = stories.filter(story =>
    favorites.includes(story.id)
  );

  if (savedStories.length === 0) {
    container.className = "library-empty";
    container.innerHTML =
      '♡<p>Your personal story collection will appear here.</p>';
    return;
  }

  container.className = "library-grid";

  container.innerHTML = savedStories.map(story => `
    <div class="library-item">
      <div class="library-item-info">
        <strong>${story.title}</strong>
        <small>${story.description}</small>
      </div>
      <button
        type="button"
        onclick="playStory('${story.title}')">
        ▶
      </button>
      <button
        type="button"
        onclick="toggleFavorite(${story.id})">
        ♥
      </button>
    </div>
  `).join("");
}

// CONTINUE LISTENING
function renderContinueListening() {
  const heading = document.querySelector(".continue-info h3");

  if (heading && currentStory) {
    heading.textContent = currentStory;
  }
}

// INITIALIZATION
function initializeStoryra() {
  addFavoriteButtons();
  renderLibrary();

  console.log("Storyra initialized successfully.");
}

document.addEventListener("DOMContentLoaded", initializeStoryra);
