const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const EVIDENCIAS_DIR = path.resolve(process.cwd(), 'evidencias');

test.describe('Pruebas de Interfaz de Usuario - PokéDex Explorer', () => {
  test.beforeAll(() => {
    fs.mkdirSync(EVIDENCIAS_DIR, { recursive: true });
  });

  test('TC-UI-01: Carga inicial del catálogo, paginación y navegación por el menú principal', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/PokéDex Explorer - Inicio/);

    const cards = page.getByTestId('pokemon-card');
    await expect(cards).toHaveCount(12);
    await expect(cards.first()).toContainText(/bulbasaur/i);
    await expect(page.getByTestId('page-indicator')).toContainText('Página 1');

    await page.waitForLoadState('networkidle');
    await page.screenshot({
      path: path.join(EVIDENCIAS_DIR, '01-inicio-catalogo.png'),
      fullPage: true,
    });

    // Probar paginación: avanzar a Página 2 y regresar a Página 1
    await page.getByTestId('next-page').click();
    await expect(page.getByTestId('page-indicator')).toContainText('Página 2');
    await expect(cards).toHaveCount(12);
    await expect(cards.first()).not.toContainText(/bulbasaur/i);

    await page.getByTestId('prev-page').click();
    await expect(page.getByTestId('page-indicator')).toContainText('Página 1');
    await expect(cards.first()).toContainText(/bulbasaur/i);

    // Validar navegación entre páginas mediante el menú principal
    await page.getByTestId('nav-favorites').click();
    await expect(page).toHaveURL(/\/favorites\.html$/);
    await expect(page.locator('h1')).toContainText('Favoritos');

    await page.getByTestId('nav-compare').click();
    await expect(page).toHaveURL(/\/compare\.html$/);
    await expect(page.locator('h1')).toContainText('Comparador');

    await page.getByTestId('nav-home').click();
    await expect(page).toHaveURL(/\/index\.html$/);
    await expect(cards).toHaveCount(12);
  });

  test('TC-UI-02: Búsqueda de Pokémon por formulario, filtro por tipo y manejo de error', async ({ page }) => {
    await page.goto('/');
    const cards = page.getByTestId('pokemon-card');
    await expect(cards).toHaveCount(12);

    // Búsqueda válida: pikachu
    await page.getByTestId('search-input').fill('pikachu');
    await page.getByTestId('search-submit').click();

    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText(/pikachu/i);
    await expect(cards.first()).toContainText('#025');
    await expect(cards.first()).toContainText(/electric/i);

    await page.waitForLoadState('networkidle');
    await page.screenshot({
      path: path.join(EVIDENCIAS_DIR, '02-busqueda-pikachu.png'),
    });

    // Búsqueda inválida: error visible
    await page.getByTestId('search-input').fill('pokemoninexistente999');
    await page.getByTestId('search-submit').click();
    await expect(page.getByTestId('error-message')).toBeVisible();
    await expect(page.getByTestId('error-message')).toContainText('No se encontró');

    // Limpiar búsqueda y restaurar catálogo
    await page.getByTestId('search-clear').click();
    await expect(page.getByTestId('error-message')).toBeHidden();
    await expect(cards).toHaveCount(12);

    // Filtro por tipo: fire
    await page.getByTestId('type-filter').selectOption('fire');
    await expect(cards.first()).toBeVisible();
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);
    for (let i = 0; i < cardCount; i++) {
      await expect(cards.nth(i)).toContainText(/fire/i);
    }
  });

  test('TC-UI-03: Navegación a página de detalle del Pokémon y regreso al inicio', async ({ page }) => {
    await page.goto('/');
    const firstCard = page.getByTestId('pokemon-card').first();
    await expect(firstCard).toContainText(/bulbasaur/i);

    await firstCard.getByTestId('detail-link').click();
    await expect(page).toHaveURL(/\/pokemon\.html\?name=bulbasaur$/);

    await expect(page.getByTestId('pokemon-detail')).toBeVisible();
    await expect(page.getByTestId('detail-name')).toContainText(/bulbasaur/i);
    await expect(page.getByTestId('detail-id')).toHaveText('#001');
    await expect(page.getByTestId('detail-types')).toContainText(/grass/i);
    await expect(page.getByTestId('detail-types')).toContainText(/poison/i);
    await expect(page.getByTestId('detail-abilities')).not.toBeEmpty();
    await expect(page.getByTestId('stat-row')).toHaveCount(6);

    await page.waitForLoadState('networkidle');
    await page.screenshot({
      path: path.join(EVIDENCIAS_DIR, '03-detalle-pokemon.png'),
      fullPage: true,
    });

    await page.getByTestId('back-home-link').click();
    await expect(page).toHaveURL(/\/index\.html$/);
  });

  test('TC-UI-04: Agregar, visualizar y eliminar favoritos entre páginas', async ({ page }) => {
    await page.goto('/');
    const firstCard = page.getByTestId('pokemon-card').first();
    await expect(firstCard).toContainText(/bulbasaur/i);

    await firstCard.getByTestId('fav-toggle').click();
    await expect(page.getByTestId('nav-favorites-count')).toHaveText('1');

    await page.getByTestId('nav-favorites').click();
    await expect(page).toHaveURL(/\/favorites\.html$/);

    const favCards = page.getByTestId('favorite-card');
    await expect(favCards).toHaveCount(1);
    await expect(favCards.first()).toContainText(/bulbasaur/i);

    await page.waitForLoadState('networkidle');
    await page.screenshot({
      path: path.join(EVIDENCIAS_DIR, '04-favoritos.png'),
    });

    await favCards.first().getByTestId('remove-fav-btn').click();
    await expect(favCards).toHaveCount(0);
    await expect(page.getByTestId('empty-favorites')).toBeVisible();
    await expect(page.getByTestId('nav-favorites-count')).toHaveText('0');
  });

  test('TC-UI-05: Formulario del comparador de Pokémon (comparación válida y validación de error)', async ({ page }) => {
    await page.goto('/compare.html');

    await page.getByTestId('pokemon1-input').fill('pikachu');
    await page.getByTestId('pokemon2-input').fill('charizard');
    await page.getByTestId('compare-submit').click();

    await expect(page.getByTestId('compare-results')).toBeVisible();
    await expect(page.getByTestId('compare-card-1')).toContainText(/pikachu/i);
    await expect(page.getByTestId('compare-card-2')).toContainText(/charizard/i);
    await expect(page.getByTestId('compare-winner')).toContainText(/CHARIZARD/i);

    await page.waitForLoadState('networkidle');
    await page.screenshot({
      path: path.join(EVIDENCIAS_DIR, '05-comparador.png'),
      fullPage: true,
    });

    // Validación de error con Pokémon inexistente
    await page.getByTestId('pokemon1-input').fill('noexiste99999');
    await page.getByTestId('compare-submit').click();
    await expect(page.getByTestId('compare-error')).toBeVisible();
    await expect(page.getByTestId('compare-error')).toContainText('No se encontró');
  });
});
