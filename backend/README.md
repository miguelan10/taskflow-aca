# TaskFlow — Backend (ACA Desarrollo Web · Actividad 3)

API RESTful construida con **Node.js**, **Express** y **SQLite (`sql.js`)** — no requiere compilación nativa ni servidores de base de datos externos, por lo que funciona directamente en Windows, macOS y Linux.

## Instalación y ejecución
```bash
cd backend
npm install
npm start
```
El servidor quedará escuchando en `http://localhost:3000`.
En el primer arranque se crea automáticamente `database/taskflow.db` a partir de `database/schema.sql` con los datos semilla.

## Conectar con el Frontend (`frontend/`)
1. Deja corriendo el Backend en una terminal (`cd backend && npm start`).
2. Abre `frontend/.env` y cambia `VITE_USE_MOCK=true` por:
   ```env
   VITE_USE_MOCK=false
   ```
3. En una segunda terminal, ejecuta el Frontend (`cd frontend && npm run dev`).
4. Abre `http://localhost:5173`: ahora todos los cambios se guardan realmente en SQLite.

## Documentación de Endpoints
Consulta el archivo `ENDPOINTS.md` para ver la tabla completa, códigos HTTP y ejemplos JSON.
