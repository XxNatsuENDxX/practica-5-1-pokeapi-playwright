# PokéDex Explorer — Práctica 5.1 (Playwright + PokéAPI)

Aplicación web multipágina **PokéDex Explorer** construida con HTML, CSS, JavaScript modular y un servidor estático en Node.js que consume la API pública **PokéAPI** (`https://pokeapi.co/api/v2`), acompañada de una suite completa de **pruebas automatizadas de interfaz de usuario (UI) y API con Playwright**.

---

## Cumplimiento de Requerimientos

| # | Requerimiento | Implementación en el proyecto |
| --- | --- | --- |
| 1 | Seleccionar o crear una aplicación web | Aplicación web multipágina **PokéDex Explorer** (`public/index.html`, `pokemon.html`, `favorites.html`, `compare.html`) servida con `server.js` |
| 2 | Utilizar Playwright o Cypress | Configurado con **Playwright** (`@playwright/test`) en `playwright.config.js` |
| 3 | Al menos 3 casos de prueba automatizados para UI | **5 casos de prueba UI** en `tests/ui/pokedex.spec.js` (`TC-UI-01` a `TC-UI-05`) |
| 4 | Validar navegación entre páginas | Validación de navegación entre `index.html`, `pokemon.html`, `favorites.html` y `compare.html` mediante menú y enlaces |
| 5 | Validar botones, formularios, menús o acciones principales | Validación de formulario de búsqueda, filtro por tipo, paginación, botones de favoritos, enlace de detalle y formulario del comparador |
| 6 | Al menos 2 pruebas automatizadas para API | **5 casos de prueba API** en `tests/api/pokeapi.spec.js` (`TC-API-01` a `TC-API-05`) |
| 7 | Validar códigos de respuesta HTTP (ej. 200, 400 o 404) | Validación de respuestas **HTTP 200** en consultas válidas y **HTTP 404** en recurso inexistente |
| 8 | Validar datos recibidos en formato JSON | Validación de cabecera `application/json`, tipos de datos, arrays, esquemas y valores esperados |
| 9 | Utilizar una API pública o propia | Consumo en vivo de la API pública **PokéAPI** (`https://pokeapi.co/api/v2`) |
| 10 | Incluir capturas, reporte o evidencia de ejecución | Carpeta `evidencias/` (5 capturas PNG, `test-results.json`, `REPORTE_EJECUCION.md`) y `playwright-report/` |
| 11 | Guardar el proyecto en GitHub | Repositorio Git inicializado en rama `main` listo para subir a GitHub |
| 12 | Entregar enlace público del repositorio | URL pública del repositorio de GitHub |

---

## Estructura del Proyecto

```text
Practica 5.1/
├── server.js                      # Servidor HTTP estático con Node.js nativo
├── package.json                   # Scripts y dependencias (@playwright/test)
├── playwright.config.js           # Configuración de Playwright (reporters + webServer)
├── public/
│   ├── index.html                 # Inicio: catálogo, búsqueda, filtro por tipo y paginación
│   ├── pokemon.html               # Detalle: imagen oficial, habilidades y estadísticas base
│   ├── favorites.html             # Favoritos: gestión persistente con localStorage
│   ├── compare.html               # Comparador: enfrentamiento de estadísticas entre dos Pokémon
│   ├── css/
│   │   └── styles.css             # Estilos responsivos PokéDex
│   └── js/
│       ├── api.js                 # Cliente de PokéAPI
│       ├── storage.js             # Persistencia de favoritos en localStorage
│       ├── nav.js                 # Contador de favoritos en barra de navegación
│       ├── index.js               # Lógica de catálogo, búsqueda y paginación
│       ├── pokemon.js             # Lógica de vista detalle
│       ├── favorites.js           # Lógica de favoritos
│       └── compare.js             # Lógica del comparador
├── tests/
│   ├── ui/
│   │   └── pokedex.spec.js        # 5 pruebas automatizadas de UI
│   └── api/
│       └── pokeapi.spec.js        # 5 pruebas automatizadas de API
├── evidencias/
│   ├── 01-inicio-catalogo.png
│   ├── 02-busqueda-pikachu.png
│   ├── 03-detalle-pokemon.png
│   ├── 04-favoritos.png
│   ├── 05-comparador.png
│   ├── test-results.json
│   └── REPORTE_EJECUCION.md
└── playwright-report/             # Reporte HTML interactivo generado por Playwright
```

---

## Tecnologías Utilizadas

- **Node.js** (servidor HTTP estático sin dependencias externas en runtime)
- **HTML5, CSS3 y JavaScript (ES Modules)**
- **PokéAPI v2** (`https://pokeapi.co/api/v2`)
- **Playwright** (`@playwright/test` + Chromium)

---

## Instalación y Ejecución

### 1. Instalar dependencias y navegador
```bash
npm install
npx playwright install chromium
```

### 2. Iniciar la aplicación web manualmente (opcional)
```bash
npm start
```
Luego abrir [http://localhost:3000](http://localhost:3000) en el navegador.

### 3. Ejecutar toda la suite de pruebas (UI + API)
Playwright inicia automáticamente `node server.js` antes de correr las pruebas:
```bash
npm test
```

Otros comandos útiles:
```bash
npm run test:ui       # Solo pruebas de interfaz de usuario
npm run test:api      # Solo pruebas de API
npm run test:headed   # Ejecutar con navegador visible
npm run report        # Abrir el reporte HTML de Playwright
```

---

## Casos de Prueba Implementados

### Interfaz de Usuario (`tests/ui/pokedex.spec.js`)
1. **TC-UI-01:** Carga inicial de 12 Pokémon, paginación (`Página 1` ↔ `Página 2`) y navegación entre páginas desde el menú principal (`Inicio`, `Favoritos`, `Comparador`).
2. **TC-UI-02:** Búsqueda por formulario (`pikachu`), manejo de error con Pokémon inexistente, botón `Limpiar` y filtro por tipo (`fire`).
3. **TC-UI-03:** Navegación a `pokemon.html?name=bulbasaur`, validación de nombre, ID `#001`, tipos, habilidades, 6 estadísticas base y botón de regreso al inicio.
4. **TC-UI-04:** Agregar Pokémon a favoritos, actualización del contador en el menú, visualización en `favorites.html` y eliminación con restauración del estado vacío.
5. **TC-UI-05:** Formulario del comparador (`pikachu` vs `charizard`), verificación de ganador por estadísticas y mensaje de error ante entrada inválida.

### API REST (`tests/api/pokeapi.spec.js`)
1. **TC-API-01:** `GET /pokemon/pikachu` — Verifica `200 OK`, cabecera JSON, `id`, `name`, tipos, habilidades, 6 estadísticas y URL de sprite.
2. **TC-API-02:** `GET /pokemon?limit=10&offset=0` — Verifica `200 OK`, metadatos de paginación y estructura de los 10 resultados.
3. **TC-API-03:** `GET /pokemon/pokemon-inexistente-999999` — Verifica `404 Not Found`.
4. **TC-API-04:** `GET /type/fire` — Verifica `200 OK`, relaciones de daño (`double_damage_to` incluye `grass`) y Pokémon pertenecientes al tipo.
5. **TC-API-05:** `GET /pokemon-species/1` — Verifica `200 OK`, datos de especie (`bulbasaur`), URL de cadena evolutiva y textos descriptivos.

---

## Evidencias de Ejecución

Resultados completos en [evidencias/REPORTE_EJECUCION.md](evidencias/REPORTE_EJECUCION.md) (**10/10 pruebas aprobadas**).

| Catálogo Inicial | Búsqueda por Formulario |
| :---: | :---: |
| ![Inicio del catálogo](evidencias/01-inicio-catalogo.png) | ![Búsqueda Pikachu](evidencias/02-busqueda-pikachu.png) |

| Detalle de Pokémon | Favoritos |
| :---: | :---: |
| ![Detalle de Pokémon](evidencias/03-detalle-pokemon.png) | ![Favoritos](evidencias/04-favoritos.png) |

| Comparador de Pokémon |
| :---: |
| ![Comparador](evidencias/05-comparador.png) |
