const { test, expect } = require('@playwright/test');

const POKEAPI_BASE = 'https://pokeapi.co/api/v2';

test.describe('Pruebas de API - PokéAPI (REST / JSON)', () => {
  test('TC-API-01: GET /pokemon/pikachu retorna HTTP 200 y estructura JSON válida', async ({ request }) => {
    const response = await request.get(`${POKEAPI_BASE}/pokemon/pikachu`);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body.id).toBe(25);
    expect(body.name).toBe('pikachu');
    expect(body.height).toBeGreaterThan(0);
    expect(body.weight).toBeGreaterThan(0);

    const typeNames = body.types.map((t) => t.type.name);
    expect(typeNames).toContain('electric');

    expect(Array.isArray(body.abilities)).toBe(true);
    expect(body.abilities.length).toBeGreaterThan(0);

    expect(Array.isArray(body.stats)).toBe(true);
    expect(body.stats).toHaveLength(6);

    expect(typeof body.sprites.front_default).toBe('string');
    expect(body.sprites.front_default).toMatch(/^https:\/\//);
  });

  test('TC-API-02: GET /pokemon?limit=10&offset=0 retorna HTTP 200 con paginación JSON válida', async ({ request }) => {
    const response = await request.get(`${POKEAPI_BASE}/pokemon?limit=10&offset=0`);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body.count).toBeGreaterThan(100);
    expect(body.previous).toBeNull();
    expect(typeof body.next).toBe('string');
    expect(body.next.length).toBeGreaterThan(0);
    expect(Array.isArray(body.results)).toBe(true);
    expect(body.results).toHaveLength(10);

    for (const item of body.results) {
      expect(typeof item.name).toBe('string');
      expect(item.url).toMatch(/https:\/\/pokeapi\.co\/api\/v2\/pokemon\/\d+\//);
    }
  });

  test('TC-API-03: GET /pokemon/pokemon-inexistente-999999 retorna HTTP 404 Not Found', async ({ request }) => {
    const response = await request.get(`${POKEAPI_BASE}/pokemon/pokemon-inexistente-999999`);

    expect(response.status()).toBe(404);
    const text = await response.text();
    expect(text).toContain('Not Found');
  });

  test('TC-API-04: GET /type/fire retorna HTTP 200 y relaciones de daño en JSON', async ({ request }) => {
    const response = await request.get(`${POKEAPI_BASE}/type/fire`);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body.name).toBe('fire');
    expect(Array.isArray(body.damage_relations.double_damage_to)).toBe(true);
    expect(body.damage_relations.double_damage_to.length).toBeGreaterThan(0);

    const doubleDamageTargets = body.damage_relations.double_damage_to.map((t) => t.name);
    expect(doubleDamageTargets).toContain('grass');

    const firePokemonNames = body.pokemon.map((entry) => entry.pokemon.name);
    expect(firePokemonNames).toContain('charmander');
  });

  test('TC-API-05: GET /pokemon-species/1 retorna HTTP 200 y datos de especie/cadena evolutiva en JSON', async ({ request }) => {
    const response = await request.get(`${POKEAPI_BASE}/pokemon-species/1`);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body.id).toBe(1);
    expect(body.name).toBe('bulbasaur');
    expect(body.is_legendary).toBe(false);
    expect(body.evolution_chain.url).toMatch(/evolution-chain\/\d+\//);
    expect(Array.isArray(body.flavor_text_entries)).toBe(true);
    expect(body.flavor_text_entries.length).toBeGreaterThan(0);
  });
});
