const request = require('supertest');
const app = require('../src/app');
const { initDatabase } = require('../src/db');

describe('TaskFlow API — Suite de Pruebas de Integración (Jest + Supertest)', () => {
  let createdProjectId;
  let createdTaskId;

  beforeAll(async () => {
    // Usa SQLite en memoria para no modificar database/taskflow.db
    await initDatabase({ inMemory: true });
  });

  test('CP-01: GET /api/health responde 200 y status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: 'ok', service: 'taskflow-backend' });
  });

  test('CP-02: GET /api/proyectos lista proyectos semilla con conteos', async () => {
    const res = await request(app).get('/api/proyectos');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(3);
    expect(res.body[0]).toHaveProperty('tareas_total');
    expect(res.body[0]).toHaveProperty('tareas_completadas');
  });

  test('CP-03: POST /api/proyectos crea un proyecto válido (201)', async () => {
    const res = await request(app)
      .post('/api/proyectos')
      .send({
        nombre: 'Proyecto Jest Test',
        descripcion: 'Prueba automatizada de creación.',
        estado: 'activo',
        fecha_inicio: '2026-12-20',
        fecha_fin: '2027-01-30',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.nombre).toBe('Proyecto Jest Test');
    createdProjectId = res.body.id;
  });

  test('CP-04: POST /api/proyectos rechaza nombre corto o fechas invertidas (400)', async () => {
    const res = await request(app)
      .post('/api/proyectos')
      .send({
        nombre: 'AB',
        estado: 'activo',
        fecha_inicio: '2027-02-10',
        fecha_fin: '2027-01-01',
      });
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(Array.isArray(res.body.details)).toBe(true);
    expect(res.body.details.length).toBeGreaterThanOrEqual(2);
  });

  test('CP-05: GET /api/proyectos/:id inexistente devuelve 404', async () => {
    const res = await request(app).get('/api/proyectos/99999');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  test('CP-06: POST /api/proyectos/:id/tareas crea tarea asociada (201)', async () => {
    const res = await request(app)
      .post(`/api/proyectos/${createdProjectId}/tareas`)
      .send({
        titulo: 'Validar cobertura Jest',
        prioridad: 'alta',
        estado: 'pendiente',
        fecha_limite: '2027-01-15',
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.proyecto_id).toBe(createdProjectId);
    createdTaskId = res.body.id;
  });

  test('CP-07: PATCH /api/tareas/:id actualiza el estado a completada (200)', async () => {
    const res = await request(app)
      .patch(`/api/tareas/${createdTaskId}`)
      .send({ estado: 'completada' });
    expect(res.statusCode).toBe(200);
    expect(res.body.estado).toBe('completada');
  });

  test('CP-08: DELETE /api/proyectos/:id elimina proyecto y verifica cascada (200 -> 404)', async () => {
    const delRes = await request(app).delete(`/api/proyectos/${createdProjectId}`);
    expect(delRes.statusCode).toBe(200);
    expect(delRes.body.deleted).toBe(true);

    const checkRes = await request(app).get(`/api/proyectos/${createdProjectId}`);
    expect(checkRes.statusCode).toBe(404);
  });
});
