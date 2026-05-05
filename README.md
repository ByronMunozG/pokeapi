# Pokédex — Prueba Técnica Full Stack

Aplicación full stack que consume la [PokéAPI](https://pokeapi.co/) y permite gestionar una lista de pokémones favoritos con soporte de **comunicación en tiempo real** entre clientes vía WebSockets.

---

## Descripción y decisiones técnicas

### Backend — NestJS + TypeScript + Arquitectura Hexagonal

Se eligió **NestJS** por su arquitectura modular y su integración nativa con WebSockets a través de `@nestjs/websockets`. El módulo `Favorites` está estructurado siguiendo **arquitectura hexagonal (ports & adapters)**, separando explícitamente dominio, aplicación e infraestructura:

```
favorites/
├── domain/
│   ├── favorite.ts                          # entidad de dominio pura (sin decoradores de ORM)
│   └── ports/
│       └── favorites.repository.port.ts     # interfaz IFavoritesRepository + token DI
├── application/
│   └── favorites.service.ts                 # caso de uso, depende del puerto (no de TypeORM)
├── infrastructure/
│   └── persistence/
│       ├── favorite.orm-entity.ts           # entidad TypeORM
│       └── favorites.typeorm.repository.ts  # adaptador que implementa el puerto
├── favorites.controller.ts                  # adaptador HTTP de entrada
└── favorites.module.ts                      # conecta el puerto con el adaptador vía DI
```

Esta separación garantiza que la lógica de negocio (`FavoritesService`) no tiene dependencias de infraestructura — el servicio recibe `IFavoritesRepository` por inyección de dependencias, sin conocer TypeORM. Cambiar el motor de base de datos (por ejemplo, de SQLite a PostgreSQL o de TypeORM a Prisma) solo requiere modificar la carpeta `infrastructure/persistence/` sin tocar dominio ni aplicación.

La base de datos elegida es **SQLite** (vía TypeORM + `better-sqlite3`), lo que elimina la necesidad de un servicio de base de datos separado en Docker y simplifica el despliegue. Los datos persisten en un volumen Docker nombrado.

Las validaciones de entrada se aplican mediante `class-validator` sobre los DTOs, con un `ValidationPipe` global configurado con `whitelist: true` y `forbidNonWhitelisted: true` — esto elimina propiedades no declaradas y retorna `400` si se envían campos no permitidos. Los errores de negocio se manejan con excepciones HTTP semánticas: `404 Not Found` cuando un recurso no existe y `409 Conflict` cuando se intenta agregar un Pokémon que ya está en favoritos.

### Frontend — Next.js 16 + React 19 + TypeScript

Se utilizó **Next.js** con App Router y componentes cliente (`'use client'`). La lógica de datos se encapsula en hooks personalizados (`usePokemonList`, `useFavorites`, `useToggleFavorite`, `usePagination`), manteniendo las páginas como simples orquestadores. El estado del servidor se gestiona con **TanStack Query**, que maneja caché, estados de carga y revalidación automática.

La paginación se almacena en los **parámetros de la URL** (`?page=N`).

El estilo visual se construyó con **Tailwind CSS** utilizando variables de tema personalizadas para mantener consistencia.

### WebSockets — Socket.IO

Se emiten tres eventos desde el backend hacia todos los clientes conectados:

- `favorite:added` — al agregar un favorito
- `favorite:removed` — al eliminarlo
- `favorite:updated` — al editar la nota

El frontend reacciona a estos eventos invalidando la caché de React Query y mostrando una notificación **toast** al usuario. Se usa `toastId` por evento para evitar notificaciones duplicadas cuando múltiples componentes escuchan el mismo socket simultáneamente.

### Tests

- **Backend**: Jest + `@nestjs/testing` — tests unitarios del servicio mockeando directamente el puerto `IFavoritesRepository` (sin `getRepositoryToken`, sin TypeORM). Gracias a la arquitectura hexagonal, los tests no dependen de ninguna infraestructura.
- **Frontend**: Vitest + React Testing Library — tests de funciones utilitarias y tests de componentes UI con jsdom.

---

## Requisitos previos

| Herramienta    | Versión mínima recomendada                        |
| -------------- | ------------------------------------------------- |
| Docker         | 24.x                                              |
| Docker Compose | v2.x (`docker compose`) o v1.x (`docker-compose`) |

---

## Ejecución

### Levantar todos los servicios

```bash
docker-compose up --build
```

No se requiere ningún archivo `.env` — los valores por defecto funcionan directamente. El proyecto incluye `.env.example` como referencia de las variables disponibles.

Una vez que los contenedores estén corriendo, la aplicación estará disponible en:

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001/api

Para detener los servicios:

```bash
docker-compose down
```

Para un reinicio completamente limpio (elimina contenedores y base de datos):

```bash
docker-compose down -v && docker-compose up --build
```

---

## Puertos

| Servicio | Puerto |
| -------- | ------ |
| Frontend | `3000` |
| Backend  | `3001` |

---

## Tests

### Backend

```bash
cd backend
npm install
npm test
```

### Frontend

```bash
cd frontend
npm install
npm test
```

---

## Cómo probar el feature de tiempo real

El objetivo es verificar que las acciones de un cliente se reflejan automáticamente en otros clientes conectados, **sin necesidad de refrescar la página**.

**Pasos:**

1. Levantar la aplicación con `docker-compose up --build`.
2. Abrir **dos pestañas** (o dos navegadores distintos) apuntando a `http://localhost:3000`.
3. En la **Pestaña A**, navegar al Pokédex y agregar cualquier pokémon a favoritos pulsando la estrella (★).
4. Observar cómo en la **Pestaña B** aparece automáticamente una notificación toast indicando que el pokémon fue agregado, y el estado de la estrella se actualiza sin recargar.
5. En la **Pestaña A**, ir a **Favorites**, editar la nota de un favorito y guardar.
6. En la **Pestaña B**, la lista de favoritos se actualizará y aparecerá un toast de confirmación.
7. Eliminar un favorito desde cualquiera de las dos pestañas y verificar que desaparece en ambas.

---

## Endpoints del backend

Base URL: `http://localhost:3001/api`

### Pokémon

| Método | Ruta           | Descripción                           | Query params                                 |
| ------ | -------------- | ------------------------------------- | -------------------------------------------- |
| `GET`  | `/pokemon`     | Lista paginada de pokémones           | `limit` (default: 20), `offset` (default: 0) |
| `GET`  | `/pokemon/:id` | Detalle de un pokémon por ID o nombre | —                                            |

### Favoritos

| Método   | Ruta             | Descripción                      | Body                                                 |
| -------- | ---------------- | -------------------------------- | ---------------------------------------------------- |
| `GET`    | `/favorites`     | Lista todos los favoritos        | —                                                    |
| `POST`   | `/favorites`     | Agrega un pokémon a favoritos    | `{ pokemonId: number, name: string, note?: string }` |
| `PATCH`  | `/favorites/:id` | Actualiza la nota de un favorito | `{ note?: string }`                                  |
| `DELETE` | `/favorites/:id` | Elimina un favorito              | — (responde `204 No Content`)                        |

### Respuestas de error

| Código            | Causa                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| `400 Bad Request` | Cuerpo de la petición inválido (campos faltantes, tipos incorrectos o propiedades no permitidas) |
| `404 Not Found`   | Favorito o Pokémon inexistente                                                                   |
| `409 Conflict`    | El Pokémon ya existe en favoritos                                                                |

### Eventos WebSocket

| Evento             | Dirección        | Payload          | Descripción                      |
| ------------------ | ---------------- | ---------------- | -------------------------------- |
| `favorite:added`   | Server → Clients | `Favorite`       | Se emite al crear un favorito    |
| `favorite:removed` | Server → Clients | `{ id: number }` | Se emite al eliminar un favorito |
| `favorite:updated` | Server → Clients | `Favorite`       | Se emite al actualizar la nota   |

**Estructura del objeto `Favorite`:**

```json
{
  "id": 1,
  "pokemonId": 25,
  "name": "pikachu",
  "note": "Mi favorito de siempre",
  "createdAt": "2026-05-05T12:00:00.000Z",
  "updatedAt": "2026-05-05T12:00:00.000Z"
}
```
