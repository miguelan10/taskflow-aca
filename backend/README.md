# TaskFlow — Backend

API RESTful construida con **Node.js**, **Express** y **SQLite (`sql.js`)** — no requiere compilación nativa ni servidores de base de datos externos, por lo que funciona directamente en Windows, macOS y Linux.

## Instalación y ejecución
```bash
cd backend
npm install
npm start
```
El servidor quedará escuchando en `http://localhost:3000`.
En el primer arranque se crea automáticamente `database/taskflow.db` a partir de `database/schema.sql` con los datos semilla.