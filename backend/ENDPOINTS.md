# Documentación de Endpoints — TaskFlow API REST

Base URL local: `http://localhost:3000`

| Método | Endpoint | Descripción | Códigos HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Verifica que el servidor está activo. | `200` |
| `GET` | `/api/proyectos` | Lista todos los proyectos con `tareas_total` y `tareas_completadas`. | `200`, `500` |
| `GET` | `/api/proyectos/:id` | Obtiene el detalle de un proyecto y su arreglo `tareas`. | `200`, `400`, `404`, `500` |
| `POST` | `/api/proyectos` | Crea un nuevo proyecto con validación de entrada. | `201`, `400`, `500` |
| `PUT` | `/api/proyectos/:id` | Actualiza un proyecto existente. | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/proyectos/:id` | Elimina un proyecto y sus tareas asociadas (`ON DELETE CASCADE`). | `200`, `400`, `404`, `500` |
| `POST` | `/api/proyectos/:id/tareas` | Crea una nueva tarea vinculada a un proyecto. | `201`, `400`, `404`, `500` |
| `PATCH` | `/api/tareas/:id` | Actualiza parcialmente estado, prioridad o datos de una tarea. | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/tareas/:id` | Elimina una tarea específica. | `200`, `400`, `404`, `500` |

## Ejemplo `POST /api/proyectos`
**Body (JSON):**
```json
{
  "nombre": "Sistema de Inventario",
  "descripcion": "Control de entradas y salidas de bodega.",
  "estado": "activo",
  "fecha_inicio": "2026-12-20",
  "fecha_fin": "2027-01-30"
}
```
**Respuesta `201 Created`:**
```json
{
  "id": 4,
  "nombre": "Sistema de Inventario",
  "descripcion": "Control de entradas y salidas de bodega.",
  "estado": "activo",
  "fecha_inicio": "2026-12-20",
  "fecha_fin": "2027-01-30",
  "created_at": "2026-12-29 21:40:00",
  "tareas_total": 0,
  "tareas_completadas": 0
}
```

## Ejemplo `POST /api/proyectos/1/tareas`
**Body (JSON):**
```json
{
  "titulo": "Crear pruebas en Postman",
  "descripcion": "Validar códigos 200, 201, 400 y 404.",
  "prioridad": "alta",
  "estado": "pendiente",
  "fecha_limite": "2027-01-10"
}
```
