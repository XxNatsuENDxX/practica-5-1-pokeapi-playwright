import { formatId } from './api.js';
import { getFavorites, removeFavorite, clearFavorites } from './storage.js';

const gridEl = document.querySelector('[data-testid="favorites-grid"]');
const emptyEl = document.querySelector('[data-testid="empty-favorites"]');
const clearBtn = document.querySelector('[data-testid="clear-favorites-btn"]');
const countInfoEl = document.querySelector('[data-testid="favorites-count-text"]');

function renderFavorites() {
  const favorites = getFavorites();
  gridEl.innerHTML = '';

  countInfoEl.textContent =
    favorites.length === 1
      ? 'Tienes 1 Pokémon guardado en favoritos.'
      : `Tienes ${favorites.length} Pokémon guardados en favoritos.`;

  if (favorites.length === 0) {
    emptyEl.classList.remove('hidden');
    clearBtn.classList.add('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  clearBtn.classList.remove('hidden');

  favorites.forEach((pokemon) => {
    const card = document.createElement('article');
    card.className = 'pokemon-card';
    card.setAttribute('data-testid', 'favorite-card');
    card.setAttribute('data-pokemon-name', pokemon.name);

    const typesHtml = (pokemon.types || [])
      .map((typeName) => `<span class="type-badge type-${typeName}">${typeName}</span>`)
      .join('');

    card.innerHTML = `
      <div class="pokemon-img-wrap">
        <img src="${pokemon.sprite}" alt="${pokemon.name}" />
      </div>
      <span class="pokemon-id">${formatId(pokemon.id)}</span>
      <h2 class="pokemon-name">${pokemon.name}</h2>
      <div class="types-list">${typesHtml}</div>
      <div class="card-actions">
        <a class="btn btn-primary" href="pokemon.html?name=${encodeURIComponent(pokemon.name)}" data-testid="fav-detail-link">Ver detalle</a>
        <button type="button" class="btn btn-danger" data-testid="remove-fav-btn">Quitar</button>
      </div>
    `;

    card.querySelector('[data-testid="remove-fav-btn"]').addEventListener('click', () => {
      removeFavorite(pokemon.name);
      renderFavorites();
    });

    gridEl.appendChild(card);
  });
}

clearBtn.addEventListener('click', () => {
  clearFavorites();
  renderFavorites();
});

renderFavorites();
