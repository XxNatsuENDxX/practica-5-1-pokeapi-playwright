import {
  fetchPokemon,
  fetchPokemonSpecies,
  getSpriteUrl,
  formatId,
  summarizePokemon,
} from './api.js';
import { isFavorite, toggleFavorite } from './storage.js';

const loaderEl = document.querySelector('[data-testid="detail-loader"]');
const errorEl = document.querySelector('[data-testid="detail-error"]');
const detailEl = document.querySelector('[data-testid="pokemon-detail"]');

const nameEl = document.querySelector('[data-testid="detail-name"]');
const idEl = document.querySelector('[data-testid="detail-id"]');
const imageEl = document.querySelector('[data-testid="detail-image"]');
const typesEl = document.querySelector('[data-testid="detail-types"]');
const descEl = document.querySelector('[data-testid="detail-description"]');
const heightEl = document.querySelector('[data-testid="detail-height"]');
const weightEl = document.querySelector('[data-testid="detail-weight"]');
const expEl = document.querySelector('[data-testid="detail-exp"]');
const abilitiesEl = document.querySelector('[data-testid="detail-abilities"]');
const statsEl = document.querySelector('[data-testid="detail-stats"]');
const favBtn = document.querySelector('[data-testid="detail-fav-btn"]');
const compareLink = document.querySelector('[data-testid="detail-compare-link"]');

const STAT_LABELS = {
  hp: 'PS (HP)',
  attack: 'Ataque',
  defense: 'Defensa',
  'special-attack': 'At. Especial',
  'special-defense': 'Def. Especial',
  speed: 'Velocidad',
};

function updateFavButton(name) {
  const active = isFavorite(name);
  favBtn.classList.toggle('is-favorite', active);
  favBtn.textContent = active ? '★ Quitar de favoritos' : '☆ Agregar a favoritos';
}

function getSpanishOrEnglishFlavor(species) {
  if (!species || !Array.isArray(species.flavor_text_entries)) {
    return 'Descripción no disponible para este Pokémon.';
  }
  const esEntry = species.flavor_text_entries.find((e) => e.language?.name === 'es');
  const enEntry = species.flavor_text_entries.find((e) => e.language?.name === 'en');
  const chosen = esEntry || enEntry;
  return chosen ? chosen.flavor_text.replace(/[\n\f\r]+/g, ' ') : 'Descripción no disponible.';
}

async function initDetail() {
  const params = new URLSearchParams(window.location.search);
  const query = params.get('name') || params.get('id') || 'pikachu';

  loaderEl.classList.remove('hidden');
  errorEl.classList.add('hidden');
  detailEl.classList.add('hidden');

  try {
    const [pokemon, species] = await Promise.all([
      fetchPokemon(query),
      fetchPokemonSpecies(query),
    ]);

    nameEl.textContent = pokemon.name;
    idEl.textContent = formatId(pokemon.id);
    imageEl.src = getSpriteUrl(pokemon);
    imageEl.alt = pokemon.name;

    typesEl.innerHTML = pokemon.types
      .map(
        (t) =>
          `<span class="type-badge type-${t.type.name}" data-testid="detail-type-badge">${t.type.name}</span>`
      )
      .join('');

    descEl.textContent = getSpanishOrEnglishFlavor(species);
    heightEl.textContent = `${(pokemon.height / 10).toFixed(1)} m`;
    weightEl.textContent = `${(pokemon.weight / 10).toFixed(1)} kg`;
    expEl.textContent = String(pokemon.base_experience ?? 'N/D');

    abilitiesEl.innerHTML = pokemon.abilities
      .map((a) => `<span class="ability-tag">${a.ability.name}</span>`)
      .join('');

    statsEl.innerHTML = pokemon.stats
      .map((s) => {
        const label = STAT_LABELS[s.stat.name] || s.stat.name;
        const pct = Math.min(100, Math.round((s.base_stat / 200) * 100));
        return `
          <div class="stat-row" data-testid="stat-row">
            <span class="stat-name">${label}</span>
            <span class="stat-value">${s.base_stat}</span>
            <div class="stat-bar-bg">
              <div class="stat-bar-fill" style="width: ${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    compareLink.href = `compare.html?p1=${encodeURIComponent(pokemon.name)}`;
    updateFavButton(pokemon.name);

    favBtn.onclick = () => {
      toggleFavorite(summarizePokemon(pokemon));
      updateFavButton(pokemon.name);
    };

    detailEl.classList.remove('hidden');
  } catch {
    errorEl.textContent = `No se pudo cargar la información del Pokémon "${query}".`;
    errorEl.classList.remove('hidden');
  } finally {
    loaderEl.classList.add('hidden');
  }
}

initDetail();
