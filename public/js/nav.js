import { getFavorites } from './storage.js';

function updateFavoritesBadge() {
  const badge = document.querySelector('[data-testid="nav-favorites-count"]');
  if (badge) {
    badge.textContent = String(getFavorites().length);
  }
}

document.addEventListener('DOMContentLoaded', updateFavoritesBadge);
window.addEventListener('favorites-updated', updateFavoritesBadge);
