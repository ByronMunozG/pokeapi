# Pokédex — Prueba Técnica Full Stack

Aplicación full stack que consume la [PokéAPI](https://pokeapi.co/) y permite gestionar una lista de pokémones favoritos con soporte de **comunicación en tiempo real** entre clientes vía WebSockets.

---

## Descripción y decisiones técnicas

### Backend — NestJS + TypeScript
Se eligió **NestJS** por su arquitectura modular y su integración nativa con WebSockets a través de `@nestjs/websockets`. La separación en módulos (Pokemon, Favorites), controladores, servicios y DTOs garantiza una clara separación de responsabilidades y facilita el mantenimiento.

La base de datos elegida es **SQLite** (vía TypeORM + `better-sqlite3`), lo que elimina la necesidad de un servicio de base de datos separado en Docker y simplifica enormemente el despliegue. Los datos persisten en un volumen Docker nombrado.

Las validaciones de entrada se aplican mediante `class-validator` sobre los DTOs, devolviendo errores HTTP coherentes.

### Frontend — Next.js 16 + React 19 + TypeScript
Se utilizó **Next.js** con App Router y componentes cliente (`'use client'`). La gestión del estado del servidor se delega a **TanStack Query** (React Query), que maneja caché, estados de carga y revalidación automática. Los WebSockets se conectan al proveedor global de la app e invalidan las queries correspondientes en tiempo real.

La paginación se almacena en los **parámetros de la URL** (`?page=N`) para que la navegación hacia atrás desde el detalle de un pokémon restaure la página correcta.

El estilo visual se construyó con **Tailwind CSS v4** utilizando variables de tema personalizadas para mantener consistencia.

### WebSockets — Socket.IO
Se emiten tres eventos desde el backend hacia todos los clientes conectados:
- `favorite:added` — al agregar un favorito
- `favorite:removed` — al eliminarlo
- `favorite:updated` — al editar la nota

El frontend reacciona a estos eventos invalidando la caché de React Query y mostrando una notificación **toast** al usuario.

---

## Requisitos previos

| Herramienta | Versión mínima recomendada |
|-------------|---------------------------|
| Docker      | 24.x                      |
| Docker Compose | v2.x (`docker compose`) o v1.x (`docker-compose`) |

No se requiere Node.js, npm ni ninguna otra dependencia local.

---

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd pokeapi
```

### 2. Crear el archivo de variables de entorno

```bash
cp .env.example .env
```

Revisar el archivo `.env` y ajustar los puertos si fuera necesario (los valores por defecto funcionan sin cambios).

### 3. Levantar todos los servicios

```bash
docker-compose up --build
```

> La flag `--build` es necesaria la primera vez o cuando haya cambios en el código. En ejecuciones posteriores puede omitirse.

Una vez que los contenedores estén corriendo, la aplicación estará disponible en:

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001/api

Para detener los servicios:

```bash
docker-compose down
```

Para detener y eliminar también el volumen de base de datos:

```bash
docker-compose down -v
```

---

## Puertos

| Servicio  | Puerto en el host | Puerto interno | Configurable vía |
|-----------|-------------------|----------------|-----------------|
| Frontend  | `3000`            | `3000`         | `FRONTEND_PORT` en `.env` |
| Backend   | `3001`            | `3001`         | `BACKEND_PORT` en `.env`  |

---

## Cómo probar el feature de tiempo real

El objetivo es verificar que las acciones de un cliente se reflejan automáticamente en otros clientes conectados, **sin necesidad de refrescar la página**.

**Pasos:**

1. Levantar la aplicación con `docker-compose up`.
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

| Método | Ruta | Descripción | Query params |
|--------|------|-------------|--------------|
| `GET` | `/pokemon` | Lista paginada de pokémones | `limit` (default: 20), `offset` (default: 0) |
| `GET` | `/pokemon/:id` | Detalle de un pokémon por ID o nombre | — |

### Favoritos

| Método | Ruta | Descripción | Body |
|--------|------|-------------|------|
| `GET` | `/favorites` | Lista todos los favoritos | — |
| `POST` | `/favorites` | Agrega un pokémon a favoritos | `{ pokemonId: number, name: string, note?: string }` |
| `PATCH` | `/favorites/:id` | Actualiza la nota de un favorito | `{ note?: string }` |
| `DELETE` | `/favorites/:id` | Elimina un favorito | — (responde `204 No Content`) |

### Eventos WebSocket

| Evento | Dirección | Payload | Descripción |
|--------|-----------|---------|-------------|
| `favorite:added` | Server → Clients | `Favorite` | Se emite al crear un favorito |
| `favorite:removed` | Server → Clients | `{ id: number }` | Se emite al eliminar un favorito |
| `favorite:updated` | Server → Clients | `Favorite` | Se emite al actualizar la nota |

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
