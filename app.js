const toggle = document.querySelector("#theme-toggle");
const root = document.documentElement;

function updateToggleButton(isDark) {
  if (!toggle) return;
  toggle.textContent = isDark ? "Light mode" : "Dark mode";
}

const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark" || savedTheme === "light") {
  root.dataset.theme = savedTheme;
}

const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
updateToggleButton(root.dataset.theme === "dark" || (!root.dataset.theme && systemDark));

if (toggle) {
  toggle.addEventListener("click", () => {
    const isDark =
      root.dataset.theme === "dark" ||
      (!root.dataset.theme && window.matchMedia("(prefers-color-scheme: dark)").matches);

    const nextTheme = isDark ? "light" : "dark";
    root.dataset.theme = nextTheme;
    localStorage.setItem("theme", nextTheme);
    updateToggleButton(nextTheme === "dark");
  });
}

// 2. Listings Data (reusing your CampusMart items)
const listings = [
  {
    id: 1,
    title: "Casio fx-83GT X Graphing Calculator",
    price: 10000,
    category: "Electronics",
    condition: "Good",
    featured: true
  },
  {
    id: 2,
    title: "HTML-5 Textbook (Used)",
    price: 2000,
    category: "Books",
    condition: "Good",
    featured: false
  },
  {
    id: 3,
    title: "Data Structures in C++",
    price: 1800,
    category: "Books",
    condition: "Like new",
    featured: false
  },
  {
    id: 4,
    title: "Maths & English Notebook Set",
    price: 800,
    category: "Stationery",
    condition: "Fair",
    featured: false
  },
  {
    id: 5,
    title: "Study Table with Drawer",
    price: 6000,
    category: "Furniture",
    condition: "Good",
    featured: false
  },
  {
    id: 6,
    title: "Logitech Wireless Mouse",
    price: 1800,
    category: "Electronics",
    condition: "Like new",
    featured: false
  }
];

const savedFavs = JSON.parse(localStorage.getItem("favs") || "[]");
const favorites = new Set(savedFavs);

const grid = document.querySelector("#listing-grid");
const searchInput = document.querySelector("#search");
const categorySelect = document.querySelector("#category");
const sortSelect = document.querySelector("#sort");
const resultCount = document.querySelector("#result-count");
const favCount = document.querySelector("#fav-count");
const savedTotal = document.querySelector("#saved-total");

const formatPrice = (n) => `Rs ${n.toLocaleString("en-PK")}`;

// Safe title highlight using DOM elements (no innerHTML)
function setHighlightedTitle(heading, title, query) {
  if (!query) {
    heading.textContent = title;
    return;
  }

  const index = title.toLowerCase().indexOf(query);
  if (index === -1) {
    heading.textContent = title;
    return;
  }

  const before = title.slice(0, index);
  const match = title.slice(index, index + query.length);
  const after = title.slice(index + query.length);

  const mark = document.createElement("mark");
  mark.textContent = match;

  heading.append(
    document.createTextNode(before),
    mark,
    document.createTextNode(after)
  );
}

function createCard(listing, query = "") {
  const article = document.createElement("article");
  article.className = "card";
  article.dataset.id = listing.id;

  if (listing.featured) {
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = "Featured";
    article.append(badge);
  }

  const img = document.createElement("img");
  img.src = `https://placehold.co/400x300?text=${encodeURIComponent(listing.category)}`;
  img.alt = listing.title;
  img.width = 400;
  img.height = 300;

  const body = document.createElement("div");
  body.className = "card-body";

  const h3 = document.createElement("h3");
  setHighlightedTitle(h3, listing.title, query);

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = formatPrice(listing.price);

  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = `${listing.category} • ${listing.condition}`;

  const favBtn = document.createElement("button");
  favBtn.className = "fav-btn";
  favBtn.type = "button";
  favBtn.setAttribute("aria-pressed", favorites.has(listing.id));
  favBtn.textContent = favorites.has(listing.id) ? "Saved" : "Save";

  body.append(h3, price, meta, favBtn);
  article.append(img, body);
  return article;
}

function updateSavedTotal() {
  if (!favCount || !savedTotal) return;

  favCount.textContent = favorites.size;

  const total = [...favorites].reduce((sum, id) => {
    const item = listings.find((l) => l.id === id);
    return item ? sum + item.price : sum;
  }, 0);

  savedTotal.textContent = `Total value of saved items: ${formatPrice(total)}`;
}

function render(items, query = "") {
  if (!grid || !resultCount) return;

  resultCount.textContent = `${items.length} item(s) found`;
  updateSavedTotal();

  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent = "No listings match your search";
    grid.replaceChildren(empty);
    return;
  }

  grid.replaceChildren(...items.map((item) => createCard(item, query)));
}

function applyFilters() {
  if (!searchInput || !categorySelect || !sortSelect) return;

  const query = searchInput.value.trim().toLowerCase();
  const chosenCategory = categorySelect.value;
  const chosenSort = sortSelect.value;

  const filtered = listings.filter((l) => {
    const matchesText =
      l.title.toLowerCase().includes(query) ||
      l.category.toLowerCase().includes(query);
    const matchesCategory =
      chosenCategory === "All" || l.category === chosenCategory;

    return matchesText && matchesCategory;
  });

  let sorted = filtered;
  if (chosenSort === "low-high") {
    sorted = filtered.toSorted((a, b) => a.price - b.price);
  } else if (chosenSort === "high-low") {
    sorted = filtered.toSorted((a, b) => b.price - a.price);
  }

  render(sorted, query);
}

if (grid && searchInput && categorySelect && sortSelect) {
  applyFilters();

  searchInput.addEventListener("input", applyFilters);
  categorySelect.addEventListener("change", applyFilters);
  sortSelect.addEventListener("change", applyFilters);

  grid.addEventListener("click", (event) => {
    const button = event.target.closest(".fav-btn");
    if (!button) return;

    const id = Number(button.closest(".card").dataset.id);
    if (favorites.has(id)) {
      favorites.delete(id);
    } else {
      favorites.add(id);
    }

    localStorage.setItem("favs", JSON.stringify([...favorites]));
    applyFilters();
  });
}