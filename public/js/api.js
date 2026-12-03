export const BASE_URL = 'https://pokeapi.co/api/v2';

export async function fetchPokemon(nameOrId) {
  const query = String(nameOrId ?? '').trim().toLowerCase();
  if (!query) {
    const err = new Error('Debe ingresar un nombre o ID de Pokémon.');
    err.status = 400;
    throw err;
  }

  const response = await fetch(`${BASE_URL}/pokemon/${encodeURIComponent(query)}`);
  if (!response.ok) {
    const err = new Error(`No se encontró el Pokémon "${query}"`);
    err.status = response.status;
    throw err;
  }

  return response.json();
}

export async function fetchPokemonList(limit = 12, offset = 0) {
  const response = await fetch(`${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`);
  if (!response.ok) {
    const err = new Error('Error al obtener la lista de Pokémon.');
    err.status = response.status;
    throw err;
  }

  const data = await response.json();
  const items = await Promise.all(data.results.map((entry) => fetchPokemon(entry.name)));

  return {
    count: data.count,
    next: data.next,
    previous: data.previous,
    items,
  };
}

export async function fetchPokemonByType(type) {
  const cleanType = String(type ?? '').trim().toLowerCase();
  const response = await fetch(`${BASE_URL}/type/${encodeURIComponent(cleanType)}`);
  if (!response.ok) {
    const err = new Error(`No se encontró el tipo "${cleanType}"`);
    err.status = response.status;
    throw err;
  }

  const data = await response.json();
  const entries = (data.pokemon || []).slice(0, 12);
  const items = await Promise.all(entries.map((entry) => fetchPokemon(entry.pokemon.name)));
  return items;
}

export async function fetchPokemonSpecies(nameOrId) {
  try {
    const query = String(nameOrId ?? '').trim().toLowerCase();
    const response = await fetch(`${BASE_URL}/pokemon-species/${encodeURIComponent(query)}`);
    if (!response.ok) {
      return null;
    }
    return response.json();
  } catch {
    return null;
  }
}

export function getSpriteUrl(pokemon) {
  return (
    pokemon?.sprites?.other?.['official-artwork']?.front_default ||
    pokemon?.sprites?.front_default ||
    ''
  );
}

export function formatId(id) {
  return `#${String(id).padStart(3, '0')}`;
}

export function getTotalStats(pokemon) {
  return (pokemon?.stats || []).reduce((acc, item) => acc + (item.base_stat || 0), 0);
}

export function summarizePokemon(pokemon) {
  return {
    id: pokemon.id,
    name: pokemon.name,
    sprite: getSpriteUrl(pokemon),
    types: (pokemon.types || []).map((t) => t.type.name),
  };
}
