const STORAGE_KEY = 'pokedex_favorites';

function emitFavoritesUpdated() {
  window.dispatchEvent(new CustomEvent('favorites-updated'));
}

export function getFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFavorites(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  emitFavoritesUpdated();
}

export function isFavorite(name) {
  const target = String(name ?? '').toLowerCase();
  return getFavorites().some((item) => item.name === target);
}

export function toggleFavorite(pokemonSummary) {
  const list = getFavorites();
  const targetName = String(pokemonSummary.name).toLowerCase();
  const exists = list.some((item) => item.name === targetName);

  if (exists) {
    const updated = list.filter((item) => item.name !== targetName);
    saveFavorites(updated);
    return false;
  }

  const updated = [
    ...list,
    {
      id: pokemonSummary.id,
      name: targetName,
      sprite: pokemonSummary.sprite,
      types: pokemonSummary.types || [],
    },
  ];
  saveFavorites(updated);
  return true;
}

export function removeFavorite(name) {
  const target = String(name ?? '').toLowerCase();
  const updated = getFavorites().filter((item) => item.name !== target);
  saveFavorites(updated);
}

export function clearFavorites() {
  saveFavorites([]);
}
