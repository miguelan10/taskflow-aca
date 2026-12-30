# TaskFlow — Frontend

Capa de presentación de **TaskFlow** construida con **React 18 (Vite)**, **Tailwind CSS**, **React Router** y **Lucide React**.

## Requisitos previos
- Node.js 18+ y npm

## Instalación y ejecución local
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
La aplicación quedará disponible en `http://localhost:5173`.

## Estructura del proyecto
- `src/components/` — Navegación responsiva, insignias de estado y modal de confirmación.
- `src/pages/` — Vistas de la aplicación: `Dashboard`, `ProjectsList`, `ProjectForm` y `ProjectDetail`.
- `src/services/api.js` — Cliente HTTP para consumir los endpoints REST del backend.