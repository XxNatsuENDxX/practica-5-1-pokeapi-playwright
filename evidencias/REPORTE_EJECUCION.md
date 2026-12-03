# Reporte de Ejecución de Pruebas Automatizadas

- **Proyecto:** PokéDex Explorer (Práctica 5.1)
- **Framework:** Playwright (`@playwright/test`)
- **Navegador:** Chromium (`Desktop Chrome`)
- **API consumida:** PokéAPI (`https://pokeapi.co/api/v2`)
- **Fecha de ejecución (UTC):** 2026-12-03T00:20:53.715Z
- **Resultado global:** **10/10 pruebas aprobadas (0 fallos, 0 flaky)**
- **Duración total de la suite:** 19.8 s (`19802.021 ms`)
- **Reporte HTML interactivo:** `playwright-report/index.html` (`npm run report`)
- **Reporte JSON:** `evidencias/test-results.json`

## Resumen de Casos de Prueba

### Pruebas de Interfaz de Usuario (`tests/ui/pokedex.spec.js`)

| ID | Caso de Prueba | Estado | Duración | Captura |
| --- | --- | --- | --- | --- |
| `TC-UI-01` | Carga inicial del catálogo, paginación y navegación por el menú principal | PASS | 6,041 ms | [01-inicio-catalogo.png](01-inicio-catalogo.png) |
| `TC-UI-02` | Búsqueda de Pokémon por formulario, filtro por tipo y manejo de error | PASS | 4,477 ms | [02-busqueda-pikachu.png](02-busqueda-pikachu.png) |
| `TC-UI-03` | Navegación a página de detalle del Pokémon y regreso al inicio | PASS | 1,958 ms | [03-detalle-pokemon.png](03-detalle-pokemon.png) |
| `TC-UI-04` | Agregar, visualizar y eliminar favoritos entre páginas | PASS | 1,930 ms | [04-favoritos.png](04-favoritos.png) |
| `TC-UI-05` | Formulario del comparador de Pokémon (comparación válida y validación de error) | PASS | 3,228 ms | [05-comparador.png](05-comparador.png) |

### Pruebas de API (`tests/api/pokeapi.spec.js`)

| ID | Caso de Prueba | Estado | Duración | Validaciones Principales |
| --- | --- | --- | --- | --- |
| `TC-API-01` | `GET /pokemon/pikachu` | PASS | 340 ms | HTTP 200, `application/json`, `id === 25`, `name === 'pikachu'`, tipo `electric`, 6 estadísticas, habilidades y sprite HTTPS |
| `TC-API-02` | `GET /pokemon?limit=10&offset=0` | PASS | 257 ms | HTTP 200, paginación (`count > 100`, `previous === null`, `next` válido), 10 resultados con `name` y `url` |
| `TC-API-03` | `GET /pokemon/pokemon-inexistente-999999` | PASS | 1,946 ms | HTTP 404 y cuerpo `Not Found` |
| `TC-API-04` | `GET /type/fire` | PASS | 180 ms | HTTP 200, relaciones de daño (`double_damage_to` incluye `grass`) y lista de Pokémon incluye `charmander` |
| `TC-API-05` | `GET /pokemon-species/1` | PASS | 182 ms | HTTP 200, `id === 1`, `name === 'bulbasaur'`, `evolution_chain.url` y `flavor_text_entries` |

## Evidencia Visual

### 1. Inicio / Catálogo PokéDex (`TC-UI-01`)
![Inicio del catálogo PokéDex](01-inicio-catalogo.png)

### 2. Búsqueda de Pokémon por formulario (`TC-UI-02`)
![Búsqueda de Pikachu](02-busqueda-pikachu.png)

### 3. Detalle del Pokémon (`TC-UI-03`)
![Detalle de Bulbasaur](03-detalle-pokemon.png)

### 4. Página de Favoritos (`TC-UI-04`)
![Favoritos](04-favoritos.png)

### 5. Comparador de Pokémon (`TC-UI-05`)
![Comparador de Pokémon](05-comparador.png)
