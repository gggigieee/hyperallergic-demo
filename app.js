const grid = document.querySelector("#artwork-grid");
const catalog = document.querySelector("#catalog");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const resultCount = document.querySelector("#result-count");
const activeSearch = document.querySelector("#active-search");
const activeQuery = document.querySelector("#active-query");
const emptyState = document.querySelector("#empty-state");
const previewDialog = document.querySelector("#artwork-preview");
const previewImage = document.querySelector("#preview-image");
const previewMedium = document.querySelector("#preview-medium");
const previewColor = document.querySelector("#preview-color");
const previewTitle = document.querySelector("#preview-title");
const previewDescription = document.querySelector("#preview-description");
const previewTags = document.querySelector("#preview-tags");
const artworkCards = [...grid.querySelectorAll(".artwork-card")];
let selectedMedium = "all";
let selectedColor = "all";
let query = "";

const ignoredSearchTerms = new Set([
  "a", "an", "and", "art", "artwork", "artworks", "for", "find", "image",
  "images", "in", "me", "of", "on", "picture", "pictures", "the", "to", "with"
]);

function normalizeSearchText(value) {
  return value.toLowerCase()
    .replace(/\bphotos?\b|\bphotographs?\b/g, "photography")
    .replace(/\bwooden\b/g, "wood")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const artworkRecords = artworkCards.map((card, index) => {
  const image = card.querySelector(".card-image");
  const colorLabel = card.querySelector(".card-color").textContent;
  return {
    card,
    index,
    medium: card.dataset.medium,
    color: card.dataset.color,
    colorLabel: normalizeSearchText(colorLabel),
    searchText: normalizeSearchText([
      card.dataset.medium,
      card.dataset.color,
      card.dataset.visualClues,
      card.textContent,
      image.alt,
      image.getAttribute("src")
    ].join(" "))
  };
});

function openPreview(card) {
  const image = card.querySelector(".card-image");
  previewImage.src = image.getAttribute("src");
  previewImage.alt = image.alt;
  previewMedium.textContent = card.dataset.medium;
  previewMedium.className = `card-medium medium-${card.dataset.medium.toLowerCase()}`;
  previewColor.textContent = card.querySelector(".card-color").textContent;
  previewTitle.textContent = card.querySelector(".card-title").textContent;
  previewDescription.textContent = image.alt;
  previewTags.replaceChildren(...[...card.querySelectorAll(".card-tag")].map((tag) => {
    const clue = document.createElement("span");
    clue.className = "preview-tag";
    clue.textContent = tag.textContent;
    return clue;
  }));
  previewDialog.showModal();
}

artworkCards.forEach((card) => {
  card.querySelector(".card-open").addEventListener("click", () => {
    openPreview(card);
  });

  const button = card.querySelector(".card-save");
  button.addEventListener("click", () => {
    const saved = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(saved));
    button.classList.toggle("saved", saved);
    button.textContent = saved ? "♥" : "♡";
  });
});

document.querySelector(".preview-close").addEventListener("click", () => {
  previewDialog.close();
});

previewDialog.addEventListener("click", (event) => {
  if (event.target === previewDialog) {
    previewDialog.close();
  }
});

function updateGallery() {
  const terms = normalizeSearchText(query).split(/\s+/)
    .filter((term) => term && !ignoredSearchTerms.has(term));
  const candidates = artworkRecords.filter((artwork) =>
    (selectedMedium === "all" || artwork.medium === selectedMedium)
      && (selectedColor === "all" || artwork.color === selectedColor)
  );
  const scoredMatches = terms.length
    ? candidates.map((artwork) => ({
      ...artwork,
      score: terms.filter((term) => artwork.searchText.includes(term)).length,
      colorScore: terms.filter((term) =>
        normalizeSearchText(`${artwork.color} ${artwork.colorLabel}`).includes(term)
      ).length,
      mediumScore: terms.filter((term) => normalizeSearchText(artwork.medium).includes(term)).length
    }))
    : [];
  const exactMetadataMatches = terms.length === 1
    ? candidates.filter((artwork) =>
      normalizeSearchText(artwork.medium) === terms[0]
        || normalizeSearchText(artwork.color) === terms[0]
    )
    : [];
  const exactMatches = scoredMatches.filter((match) => match.score === terms.length);
  const matchingWorks = exactMetadataMatches.length
    ? exactMetadataMatches
    : terms.length
      ? (exactMatches.length ? exactMatches : scoredMatches.filter((match) => match.score > 0))
      .sort((first, second) =>
        second.score - first.score
          || second.colorScore - first.colorScore
          || second.mediumScore - first.mediumScore
          || first.index - second.index
      )
      : candidates;
  grid.replaceChildren(...matchingWorks.map((work) => work.card));
  resultCount.textContent = `${matchingWorks.length} ${matchingWorks.length === 1 ? "work" : "works"}`;
  emptyState.hidden = matchingWorks.length > 0;
  activeSearch.hidden = !query;
  activeQuery.textContent = query ? `“${query}”` : "";
  return matchingWorks;
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  query = searchInput.value.trim();
  updateGallery();
  if (query) {
    catalog.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

searchInput.addEventListener("input", () => {
  query = searchInput.value.trim();
  updateGallery();
});

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => {
    searchInput.value = button.dataset.query;
    query = button.dataset.query;
    updateGallery();
  });
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    selectedMedium = button.dataset.medium;
    document.querySelectorAll(".filter-button").forEach((filter) => {
      const selected = filter === button;
      filter.classList.toggle("selected", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    updateGallery();
  });
});

document.querySelectorAll(".color-swatch").forEach((button) => {
  button.addEventListener("click", () => {
    selectedColor = button.dataset.color;
    document.querySelectorAll(".color-swatch").forEach((swatch) => {
      const selected = swatch === button;
      swatch.classList.toggle("selected", selected);
      swatch.setAttribute("aria-pressed", String(selected));
    });
    updateGallery();
  });
});

document.querySelector("#clear-search").addEventListener("click", () => {
  searchInput.value = "";
  query = "";
  updateGallery();
  searchInput.focus();
});

document.querySelector("#reset-filters").addEventListener("click", () => {
  searchInput.value = "";
  query = "";
  selectedMedium = "all";
  selectedColor = "all";
  document.querySelectorAll(".filter-button").forEach((button) => {
    const selected = button.dataset.medium === "all";
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  document.querySelectorAll(".color-swatch").forEach((button) => {
    const selected = button.dataset.color === "all";
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  updateGallery();
});

updateGallery();
