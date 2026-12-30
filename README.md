# TaskFlow

Aplicación web Full-Stack para la gestión de proyectos y tareas, desarrollada para la asignatura de **Desarrollo Web** (Corporación Unificada Nacional de Educación Superior — CUN).

## Tecnologías
- **Frontend:** React 18 (Vite), Tailwind CSS, React Router, Lucide React
- **Backend:** Node.js, Express
- **Base de datos:** SQLite (`sql.js`) con relación `1:N` (`ON DELETE CASCADE`)
- **Pruebas:** Postman y Jest + Supertest

## Estructura del repositorio
- `frontend/` — Interfaz de usuario responsiva (Dashboard, listado de proyectos, formularios validados y detalle de tareas).
- `backend/` — API RESTful, validaciones, esquema SQL (`database/schema.sql`), documentación de endpoints (`ENDPOINTS.md`) y pruebas de integración (`tests/`).
- `postman/` — Colección de pruebas para validación de endpoints.

## Cómo ejecutarlo localmente

### 1. Backend
```
cd backend
npm install
npm start
```
El servidor quedará corriendo en `http://localhost:3000`.

### 2. Frontend
En otra terminal:
```
cd frontend
cp .env.example .env   # En Windows PowerShell: copy .env.example .env
npm install
npm run dev
```
*(En `frontend/.env`, configura `VITE_USE_MOCK=false` para conectarlo al backend.)*
La aplicación abrirá en `http://localhost:5173`.

## Pruebas automatizadas
Dentro de la carpeta `backend/`:
```
npm test
```

## Autor
- **Miguel S.** — Desarrollo Web, CUN
