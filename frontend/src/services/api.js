const API_URL = import.meta.env.VITE_API_URL || '/api';
const USE_MOCK = String(import.meta.env.VITE_USE_MOCK ?? 'true').toLowerCase() === 'true';
const STORAGE_KEY = 'taskflow_react_mock_v1';

const DEFAULT_MOCK = {
  projects: [
    {
      id: 1,
      nombre: 'Portal Académico CUN',
      descripcion: 'Rediseño responsivo del portal de consulta de notas, horarios y trámites estudiantiles.',
      estado: 'activo',
      fecha_inicio: '2026-12-01',
      fecha_fin: '2027-01-20',
      created_at: '2026-12-01T09:00:00Z',
    },
    {
      id: 2,
      nombre: 'API REST TaskFlow',
      descripcion: 'Implementación de endpoints CRUD en Node.js y Express con persistencia en SQLite.',
      estado: 'activo',
      fecha_inicio: '2026-12-10',
      fecha_fin: '2027-01-12',
      created_at: '2026-12-10T10:30:00Z',
    },
    {
      id: 3,
      nombre: 'Documentación ACA 1',
      descripcion: 'Informe de arquitectura cliente-servidor, modelo entidad-relación y cronograma.',
      estado: 'completado',
      fecha_inicio: '2026-12-02',
      fecha_fin: '2026-12-29',
      created_at: '2026-12-02T08:00:00Z',
    },
  ],
  tasks: [
    { id: 101, proyecto_id: 1, titulo: 'Maquetar vista Dashboard', descripcion: 'Crear tarjetas KPI y barra de navegación responsiva.', prioridad: 'alta', estado: 'completada', fecha_limite: '2026-12-30' },
    { id: 102, proyecto_id: 1, titulo: 'Validar formulario en cliente', descripcion: 'Comprobar campos obligatorios y fechas coherentes.', prioridad: 'alta', estado: 'en_progreso', fecha_limite: '2027-01-03' },
    { id: 103, proyecto_id: 2, titulo: 'Crear esquema SQL en SQLite', descripcion: 'Tablas PROYECTOS y TAREAS con ON DELETE CASCADE.', prioridad: 'alta', estado: 'completada', fecha_limite: '2026-12-28' },
    { id: 104, proyecto_id: 2, titulo: 'Exponer endpoints /api/proyectos', descripcion: 'Operaciones GET, POST, PUT y DELETE con códigos HTTP.', prioridad: 'alta', estado: 'pendiente', fecha_limite: '2027-01-06' },
    { id: 105, proyecto_id: 3, titulo: 'Elaborar diagramas y MER', descripcion: 'Documentación visual para el informe de la Actividad 1.', prioridad: 'media', estado: 'completada', fecha_limite: '2026-12-29' },
  ],
  nextProjectId: 4,
  nextTaskId: 106,
};

function readMock() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignorar error de almacenamiento
  }
  return structuredClone(DEFAULT_MOCK);
}

function writeMock(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignorar error de almacenamiento
  }
}

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || data?.message || `Error HTTP ${res.status}`);
  }
  return data;
}

export const isMockMode = USE_MOCK;

export const api = {
  async getProjects() {
    if (!USE_MOCK) return request('/proyectos');
    const db = readMock();
    return db.projects.map((p) => {
      const tareas = db.tasks.filter((t) => t.proyecto_id === p.id);
      const completadas = tareas.filter((t) => t.estado === 'completada').length;
      return { ...p, tareas_total: tareas.length, tareas_completadas: completadas };
    });
  },

  async getAllTasks() {
    if (!USE_MOCK) {
      const projects = await request('/proyectos');
      const details = await Promise.all(projects.map((p) => request(`/proyectos/${p.id}`)));
      return details.flatMap((d) => d.tareas || []);
    }
    return readMock().tasks;
  },

  async getProjectById(id) {
    const numId = Number(id);
    if (!USE_MOCK) return request(`/proyectos/${numId}`);
    const db = readMock();
    const project = db.projects.find((p) => p.id === numId);
    if (!project) throw new Error('Proyecto no encontrado');
    return { ...project, tareas: db.tasks.filter((t) => t.proyecto_id === numId) };
  },

  async createProject(payload) {
    if (!USE_MOCK) return request('/proyectos', { method: 'POST', body: JSON.stringify(payload) });
    const db = readMock();
    const created = { id: db.nextProjectId++, ...payload, created_at: new Date().toISOString() };
    db.projects.unshift(created);
    writeMock(db);
    return created;
  },

  async updateProject(id, payload) {
    const numId = Number(id);
    if (!USE_MOCK) return request(`/proyectos/${numId}`, { method: 'PUT', body: JSON.stringify(payload) });
    const db = readMock();
    const idx = db.projects.findIndex((p) => p.id === numId);
    if (idx === -1) throw new Error('Proyecto no encontrado');
    db.projects[idx] = { ...db.projects[idx], ...payload };
    writeMock(db);
    return db.projects[idx];
  },

  async deleteProject(id) {
    const numId = Number(id);
    if (!USE_MOCK) return request(`/proyectos/${numId}`, { method: 'DELETE' });
    const db = readMock();
    db.projects = db.projects.filter((p) => p.id !== numId);
    db.tasks = db.tasks.filter((t) => t.proyecto_id !== numId);
    writeMock(db);
    return { deleted: true };
  },

  async createTask(projectId, payload) {
    const numId = Number(projectId);
    if (!USE_MOCK) return request(`/proyectos/${numId}/tareas`, { method: 'POST', body: JSON.stringify(payload) });
    const db = readMock();
    const created = { id: db.nextTaskId++, proyecto_id: numId, ...payload };
    db.tasks.unshift(created);
    writeMock(db);
    return created;
  },

  async updateTask(taskId, payload) {
    const numId = Number(taskId);
    if (!USE_MOCK) return request(`/tareas/${numId}`, { method: 'PATCH', body: JSON.stringify(payload) });
    const db = readMock();
    const idx = db.tasks.findIndex((t) => t.id === numId);
    if (idx === -1) throw new Error('Tarea no encontrada');
    db.tasks[idx] = { ...db.tasks[idx], ...payload };
    writeMock(db);
    return db.tasks[idx];
  },

  async deleteTask(taskId) {
    const numId = Number(taskId);
    if (!USE_MOCK) return request(`/tareas/${numId}`, { method: 'DELETE' });
    const db = readMock();
    db.tasks = db.tasks.filter((t) => t.id !== numId);
    writeMock(db);
    return { deleted: true };
  },
};
