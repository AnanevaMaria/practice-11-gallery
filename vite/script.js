const get = id => document.getElementById(id);
const form = get("add-form");
const gallery = get("gallery");
const search = get("search");
const tabs = get("categories");
const banner = get("banner");
const details = get("details");
const normalize = text => text.trim().toLocaleLowerCase("ru");
const artifacts = new Map();
let activeCategory = "";

function button(label, action) {
  const element = document.createElement("button");
  element.type = "button";
  element.textContent = label;
  element.addEventListener("click", action);
  return element;
}

function filterCards() {
  const query = normalize(search.value);
  for (const [card, item] of artifacts) {
    const category = normalize(item.category);
    card.hidden = !category.includes(query) ||
      Boolean(activeCategory && category !== activeCategory);
  }
  get("count").textContent = "Артефактов: " + artifacts.size;
}

function updateTabs() {
  const categories = new Map([["", "Все"]]);
  for (const item of artifacts.values()) {
    const key = normalize(item.category);
    if (!categories.has(key)) categories.set(key, item.category);
  }
  if (!categories.has(activeCategory)) activeCategory = "";
  tabs.replaceChildren();
  for (const [key, label] of categories) {
    const tab = button(label, () => {
      activeCategory = key;
      updateTabs();
      filterCards();
      tabs.querySelector('[aria-pressed="true"]').focus();
    });
    tab.setAttribute("aria-pressed", String(key === activeCategory));
    tabs.append(tab);
  }
}

function openDetails(item) {
  get("detail-title").textContent = item.title;
  get("detail-category").textContent = "Категория: " + item.category;
  const image = get("detail-image");
  image.alt = item.title;
  image.setAttribute("src", item.image);
  details.showModal();
}

function addArtifact(item) {
  const card = document.createElement("article");
  card.classList.add("card");
  const title = document.createElement("h2");
  title.textContent = item.title;
  const category = document.createElement("p");
  category.textContent = item.category;
  const image = document.createElement("img");
  image.loading = "lazy";
  image.width = 280;
  image.height = 140;
  image.alt = item.title;
  image.setAttribute("src", item.image);
  const actions = document.createElement("div");
  actions.classList.add("actions");
  const favorite = button("В избранное", () => {
    if (card.classList.contains("favorite")) {
      card.classList.remove("favorite");
    } else {
      card.classList.add("favorite");
    }
    const selected = card.classList.contains("favorite");
    favorite.setAttribute("aria-pressed", String(selected));
    favorite.textContent = selected ? "Убрать из избранного" : "В избранное";
  });
  favorite.setAttribute("aria-pressed", "false");
  const remove = button("Удалить", () => {
    artifacts.delete(card);
    card.remove();
    updateTabs();
    filterCards();
    search.focus();
  });
  actions.append(button("Подробнее", () => openDetails(item)), favorite, remove);
  card.append(image, title, category, actions);
  card.addEventListener("click", event => {
    if (!event.target.closest("button")) openDetails(item);
  });
  card.addEventListener("mouseover", () => card.classList.add("highlight"));
  card.addEventListener("mouseleave", () => card.classList.remove("highlight"));
  artifacts.set(card, item);
  gallery.append(card);
  updateTabs();
  filterCards();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const title = data.get("title").trim();
  const category = data.get("category").trim();
  const image = data.get("image").trim();
  let message = "";
  if (!title || !category || !image) {
    message = "Заполните все поля, чтобы добавить артефакт.";
  } else {
    try {
      if (!["http:", "https:"].includes(new URL(image).protocol)) {
        message = "Укажите адрес изображения с http или https.";
      }
    } catch {
      message = "Укажите корректный URL изображения.";
    }
  }
  banner.textContent = message;
  banner.hidden = !message;
  if (message) return;

  activeCategory = "";
  search.value = "";
  addArtifact({ title, category, image });
  form.reset();
  form.elements.title.focus();
});

search.addEventListener("input", filterCards);
details.addEventListener("close", () => get("detail-image").removeAttribute("src"));
get("theme").addEventListener("click", event => {
  const dark = document.body.classList.toggle("dark-theme");
  event.currentTarget.setAttribute("aria-pressed", String(dark));
  event.currentTarget.textContent = dark ? "Светлая тема" : "Тёмная тема";
});
updateTabs();
filterCards();

addArtifact({ title: "Глиняный кувшин", category: "Керамика", image: new URL("./images/clay.webp", import.meta.url).href });
addArtifact({ title: "Зелёный кристалл", category: "Минералы", image: new URL("./images/stone.webp", import.meta.url).href });
