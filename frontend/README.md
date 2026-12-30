# TaskFlow — Frontend (ACA Desarrollo Web · Actividad 2)

Capa de presentación de **TaskFlow** construida con **React 18 (Vite)**, **Tailwind CSS**, **React Router** y **Lucide React** para la Corporación Unificada Nacional de Educación Superior (CUN).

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

## Conexión con el Backend (Actividad 3)
Por defecto, `.env.example` trae `VITE_USE_MOCK=true` para que puedas probar y tomar capturas de las 4 vistas sin encender el servidor. Cuando tengas corriendo la API de Node.js + Express en `http://localhost:3000`, cambia `VITE_USE_MOCK=false` en `.env` y el servicio `src/services/api.js` consumirá automáticamente los endpoints reales `/api/...`.

## Estructura del proyecto
- `src/components/` — Navegación responsiva, insignias de estado y modal de confirmación.
- `src/pages/` — 4 vistas obligatorias: `Dashboard`, `ProjectsList`, `ProjectForm` y `ProjectDetail`.
- `src/services/api.js` — Capa desacoplada de consumo HTTP REST con modo mock opcional.

## Subir a GitHub
```bash
git init
git add .
git commit -m "feat(frontend): estructura React + Vite + Tailwind y 4 vistas TaskFlow"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/taskflow-aca.git
git push -u origin main
```
