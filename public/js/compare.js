import { fetchPokemon, getSpriteUrl, formatId, getTotalStats } from './api.js';

const formEl = document.querySelector('[data-testid="compare-form"]');
const input1El = document.querySelector('[data-testid="pokemon1-input"]');
const input2El = document.querySelector('[data-testid="pokemon2-input"]');
const loaderEl = document.querySelector('[data-testid="compare-loader"]');
const errorEl = document.querySelector('[data-testid="compare-error"]');
const resultsEl = document.querySelector('[data-testid="compare-results"]');
const winnerEl = document.querySelector('[data-testid="compare-winner"]');
const card1El = document.querySelector('[data-testid="compare-card-1"]');
const card2El = document.querySelector('[data-testid="compare-card-2"]');

function renderCompareCard(container, pokemon) {
  const total = getTotalStats(pokemon);
  const typesHtml = pokemon.types
    .map((t) => `<span class="type-badge type-${t.type.name}">${t.type.name}</span>`)
    .join('');

  const statsHtml = pokemon.stats
    .map((s) => {
      const pct = Math.min(100, Math.round((s.base_stat / 200) * 100));
      return `
        <div class="stat-row">
          <span class="stat-name">${s.stat.name}</span>
          <span class="stat-value">${s.base_stat}</span>
          <div class="stat-bar-bg">
            <div class="stat-bar-fill" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="compare-card-header">
      <div class="pokemon-img-wrap">
        <img src="${getSpriteUrl(pokemon)}" alt="${pokemon.name}" />
      </div>
      <span class="pokemon-id">${formatId(pokemon.id)}</span>
      <h2 class="pokemon-name">${pokemon.name}</h2>
      <div class="types-list">${typesHtml}</div>
    </div>
    <div>${statsHtml}</div>
    <div class="compare-total">
      <span>Total de estadísticas</span>
      <span>${total} pts</span>
    </div>
  `;
}

async function runComparison(name1, name2) {
  const q1 = name1.trim();
  const q2 = name2.trim();

  errorEl.classList.add('hidden');
  resultsEl.classList.add('hidden');

  if (!q1 || !q2) {
    errorEl.textContent = 'Debes ingresar dos nombres o IDs de Pokémon para comparar.';
    errorEl.classList.remove('hidden');
    return;
  }

  loaderEl.classList.remove('hidden');

  try {
    const [p1, p2] = await Promise.all([fetchPokemon(q1), fetchPokemon(q2)]);
    const total1 = getTotalStats(p1);
    const total2 = getTotalStats(p2);

    renderCompareCard(card1El, p1);
    renderCompareCard(card2El, p2);

    if (total1 > total2) {
      winnerEl.textContent = `Ganador por estadísticas totales: ${p1.name.toUpperCase()} (${total1} vs ${total2} pts)`;
    } else if (total2 > total1) {
      winnerEl.textContent = `Ganador por estadísticas totales: ${p2.name.toUpperCase()} (${total2} vs ${total1} pts)`;
    } else {
      winnerEl.textContent = `Empate perfecto entre ${p1.name.toUpperCase()} y ${p2.name.toUpperCase()} (${total1} pts)`;
    }

    resultsEl.classList.remove('hidden');
  } catch (err) {
    errorEl.textContent = err.message || 'No se pudo completar la comparación. Verifica los nombres ingresados.';
    errorEl.classList.remove('hidden');
  } finally {
    loaderEl.classList.add('hidden');
  }
}

formEl.addEventListener('submit', (event) => {
  event.preventDefault();
  runComparison(input1El.value, input2El.value);
});

const params = new URLSearchParams(window.location.search);
const p1Param = params.get('p1');
const p2Param = params.get('p2');
if (p1Param) input1El.value = p1Param;
if (p2Param) input2El.value = p2Param;
if (p1Param && p2Param) {
  runComparison(p1Param, p2Param);
}
