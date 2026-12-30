const express = require('express');
const cors = require('cors');
const { queryAll, queryOne, run } = require('./db');
const { parseId, validateProject, validateTask } = require('./validators');

const app = express();

app.use(cors());
app.use(express.json());

// Salud de la API
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'taskflow-backend' });
});

// 1. GET /api/proyectos — Lista proyectos con conteo de tareas
app.get('/api/proyectos', (req, res, next) => {
  try {
    const rows = queryAll(`
      SELECT
        p.*,
        COUNT(t.id) AS tareas_total,
        SUM(CASE WHEN t.estado = 'completada' THEN 1 ELSE 0 END) AS tareas_completadas
      FROM proyectos p
      LEFT JOIN tareas t ON t.proyecto_id = p.id
      GROUP BY p.id
      ORDER BY p.id DESC
    `);
    const formatted = rows.map((r) => ({
      ...r,
      tareas_total: Number(r.tareas_total || 0),
      tareas_completadas: Number(r.tareas_completadas || 0),
    }));
    res.status(200).json(formatted);
  } catch (err) {
    next(err);
  }
});

// 2. GET /api/proyectos/:id — Detalle de un proyecto y sus tareas
app.get('/api/proyectos/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID de proyecto inválido.' });

    const project = queryOne('SELECT * FROM proyectos WHERE id = ?', [id]);
    if (!project) return res.status(404).json({ error: 'Proyecto no encontrado.' });

    const tareas = queryAll('SELECT * FROM tareas WHERE proyecto_id = ? ORDER BY id DESC', [id]);
    res.status(200).json({ ...project, tareas });
  } catch (err) {
    next(err);
  }
});

// 3. POST /api/proyectos — Crear un proyecto
app.post('/api/proyectos', (req, res, next) => {
  try {
    const { valid, errors, data } = validateProject(req.body || {}, false);
    if (!valid) return res.status(400).json({ error: errors[0], details: errors });

    const result = run(
      `INSERT INTO proyectos (nombre, descripcion, estado, fecha_inicio, fecha_fin)
       VALUES (?, ?, ?, ?, ?)`,
      [data.nombre, data.descripcion, data.estado, data.fecha_inicio, data.fecha_fin]
    );
    const created = queryOne('SELECT * FROM proyectos WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json({ ...created, tareas_total: 0, tareas_completadas: 0 });
  } catch (err) {
    next(err);
  }
});

// 4. PUT /api/proyectos/:id — Actualizar un proyecto
app.put('/api/proyectos/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID de proyecto inválido.' });

    const existing = queryOne('SELECT * FROM proyectos WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Proyecto no encontrado.' });

    const { valid, errors, data } = validateProject(req.body || {}, false);
    if (!valid) return res.status(400).json({ error: errors[0], details: errors });

    run(
      `UPDATE proyectos
       SET nombre = ?, descripcion = ?, estado = ?, fecha_inicio = ?, fecha_fin = ?
       WHERE id = ?`,
      [data.nombre, data.descripcion, data.estado, data.fecha_inicio, data.fecha_fin, id]
    );
    const updated = queryOne('SELECT * FROM proyectos WHERE id = ?', [id]);
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
});

// 5. DELETE /api/proyectos/:id — Eliminar proyecto (y sus tareas en cascada)
app.delete('/api/proyectos/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID de proyecto inválido.' });

    const existing = queryOne('SELECT * FROM proyectos WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Proyecto no encontrado.' });

    run('DELETE FROM proyectos WHERE id = ?', [id]);
    res.status(200).json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
});

// 6. POST /api/proyectos/:id/tareas — Crear tarea en un proyecto
app.post('/api/proyectos/:id/tareas', (req, res, next) => {
  try {
    const projectId = parseId(req.params.id);
    if (!projectId) return res.status(400).json({ error: 'ID de proyecto inválido.' });

    const project = queryOne('SELECT id FROM proyectos WHERE id = ?', [projectId]);
    if (!project) return res.status(404).json({ error: 'Proyecto no encontrado.' });

    const { valid, errors, data } = validateTask(req.body || {}, false);
    if (!valid) return res.status(400).json({ error: errors[0], details: errors });

    const result = run(
      `INSERT INTO tareas (proyecto_id, titulo, descripcion, prioridad, estado, fecha_limite)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [projectId, data.titulo, data.descripcion || '', data.prioridad, data.estado, data.fecha_limite ?? null]
    );
    const created = queryOne('SELECT * FROM tareas WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// 7. PATCH /api/tareas/:id — Actualizar parcialmente una tarea
app.patch('/api/tareas/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID de tarea inválido.' });

    const existing = queryOne('SELECT * FROM tareas WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Tarea no encontrada.' });

    const { valid, errors, data } = validateTask(req.body || {}, true);
    if (!valid) return res.status(400).json({ error: errors[0], details: errors });

    const merged = {
      titulo: data.titulo !== undefined ? data.titulo : existing.titulo,
      descripcion: data.descripcion !== undefined ? data.descripcion : existing.descripcion,
      prioridad: data.prioridad !== undefined ? data.prioridad : existing.prioridad,
      estado: data.estado !== undefined ? data.estado : existing.estado,
      fecha_limite: data.fecha_limite !== undefined ? data.fecha_limite : existing.fecha_limite,
    };

    run(
      `UPDATE tareas
       SET titulo = ?, descripcion = ?, prioridad = ?, estado = ?, fecha_limite = ?
       WHERE id = ?`,
      [merged.titulo, merged.descripcion, merged.prioridad, merged.estado, merged.fecha_limite, id]
    );
    const updated = queryOne('SELECT * FROM tareas WHERE id = ?', [id]);
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
});

// 8. DELETE /api/tareas/:id — Eliminar una tarea
app.delete('/api/tareas/:id', (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'ID de tarea inválido.' });

    const existing = queryOne('SELECT * FROM tareas WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Tarea no encontrada.' });

    run('DELETE FROM tareas WHERE id = ?', [id]);
    res.status(200).json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
});

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
});

// Manejo global de errores (500)
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

module.exports = app;
