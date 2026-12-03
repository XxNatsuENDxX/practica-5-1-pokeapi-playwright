import {
  fetchPokemon,
  fetchPokemonList,
  fetchPokemonByType,
  getSpriteUrl,
  formatId,
  summarizePokemon,
} from './api.js';
import { isFavorite, toggleFavorite } from './storage.js';

const PAGE_LIMIT = 12;
let currentPage = 1;
let totalPages = 1;
let currentPokemonList = [];

const gridEl = document.querySelector('[data-testid="pokemon-grid"]');
const loaderEl = document.querySelector('[data-testid="loader"]');
const errorEl = document.querySelector('[data-testid="error-message"]');
const paginationEl = document.querySelector('[data-testid="pagination"]');
const prevBtn = document.querySelector('[data-testid="prev-page"]');
const nextBtn = document.querySelector('[data-testid="next-page"]');
const pageIndicatorEl = document.querySelector('[data-testid="page-indicator"]');
const searchForm = document.querySelector('[data-testid="search-form"]');
const searchInput = document.querySelector('[data-testid="search-input"]');
const clearBtn = document.querySelector('[data-testid="search-clear"]');
const typeFilter = document.querySelector('[data-testid="type-filter"]');

function setLoading(isLoading) {
  loaderEl.classList.toggle('hidden', !isLoading);
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
}

function hideError() {
  errorEl.textContent = '';
  errorEl.classList.add('hidden');
}

function renderCards(items) {
  currentPokemonList = items;
  gridEl.innerHTML = '';

  items.forEach((pokemon) => {
    const summary = summarizePokemon(pokemon);
    const favActive = isFavorite(pokemon.name);

    const card = document.createElement('article');
    card.className = 'pokemon-card';
    card.setAttribute('data-testid', 'pokemon-card');
    card.setAttribute('data-pokemon-name', pokemon.name);

    const typesHtml = summary.types
      .map(
        (typeName) =>
          `<span class="type-badge type-${typeName}" data-testid="type-badge">${typeName}</span>`
      )
      .join('');

    card.innerHTML = `
      <div class="pokemon-img-wrap">
        <img src="${getSpriteUrl(pokemon)}" alt="${pokemon.name}" loading="lazy" />
      </div>
      <span class="pokemon-id">${formatId(pokemon.id)}</span>
      <h2 class="pokemon-name">${pokemon.name}</h2>
      <div class="types-list">${typesHtml}</div>
      <div class="card-actions">
        <a class="btn btn-primary" href="pokemon.html?name=${encodeURIComponent(pokemon.name)}" data-testid="detail-link">Ver detalle</a>
        <button type="button" class="btn btn-outline btn-fav ${favActive ? 'is-favorite' : ''}" data-testid="fav-toggle" aria-pressed="${favActive}">
          ${favActive ? '★ Guardado' : '☆ Favorito'}
        </button>
      </div>
    `;

    const favBtn = card.querySelector('[data-testid="fav-toggle"]');
    favBtn.addEventListener('click', () => {
      const nowFav = toggleFavorite(summary);
      favBtn.classList.toggle('is-favorite', nowFav);
      favBtn.setAttribute('aria-pressed', String(nowFav));
      favBtn.textContent = nowFav ? '★ Guardado' : '☆ Favorito';
    });

    gridEl.appendChild(card);
  });
}

async function loadCatalogPage(page = 1) {
  hideError();
  setLoading(true);
  gridEl.innerHTML = '';

  try {
    const offset = (page - 1) * PAGE_LIMIT;
    const data = await fetchPokemonList(PAGE_LIMIT, offset);
    currentPage = page;
    totalPages = Math.max(1, Math.ceil(data.count / PAGE_LIMIT));

    renderCards(data.items);

    pageIndicatorEl.textContent = `Página ${currentPage} de ${totalPages}`;
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = !data.next;
    paginationEl.classList.remove('hidden');
  } catch (error) {
    showError(error.message || 'Ocurrió un error al cargar el catálogo.');
    paginationEl.classList.add('hidden');
  } finally {
    setLoading(false);
  }
}

async function handleSearch(event) {
  event.preventDefault();
  const query = searchInput.value.trim();

  if (!query) {
    typeFilter.value = 'all';
    await loadCatalogPage(1);
    return;
  }

  hideError();
  setLoading(true);
  gridEl.innerHTML = '';
  paginationEl.classList.add('hidden');

  try {
    const pokemon = await fetchPokemon(query);
    renderCards([pokemon]);
  } catch {
    showError(`No se encontró el Pokémon "${query}". Verifica el nombre o número.`);
  } finally {
    setLoading(false);
  }
}

async function handleTypeChange() {
  const selectedType = typeFilter.value;
  searchInput.value = '';

  if (selectedType === 'all') {
    await loadCatalogPage(currentPage);
    return;
  }

  hideError();
  setLoading(true);
  gridEl.innerHTML = '';
  paginationEl.classList.add('hidden');

  try {
    const items = await fetchPokemonByType(selectedType);
    renderCards(items);
  } catch (error) {
    showError(error.message || 'No se pudo filtrar por ese tipo.');
  } finally {
    setLoading(false);
  }
}

async function handleClear() {
  searchInput.value = '';
  typeFilter.value = 'all';
  await loadCatalogPage(1);
}

searchForm.addEventListener('submit', handleSearch);
clearBtn.addEventListener('click', handleClear);
typeFilter.addEventListener('change', handleTypeChange);
prevBtn.addEventListener('click', () => {
  if (currentPage > 1) loadCatalogPage(currentPage - 1);
});
nextBtn.addEventListener('click', () => {
  if (currentPage < totalPages) loadCatalogPage(currentPage + 1);
});

window.addEventListener('favorites-updated', () => {
  if (currentPokemonList.length > 0 && gridEl.children.length > 0) {
    const buttons = gridEl.querySelectorAll('[data-testid="pokemon-card"]');
    buttons.forEach((card) => {
      const name = card.getAttribute('data-pokemon-name');
      const favBtn = card.querySelector('[data-testid="fav-toggle"]');
      const favActive = isFavorite(name);
      if (favBtn) {
        favBtn.classList.toggle('is-favorite', favActive);
        favBtn.setAttribute('aria-pressed', String(favActive));
        favBtn.textContent = favActive ? '★ Guardado' : '☆ Favorito';
      }
    });
  }
});

loadCatalogPage(1);
