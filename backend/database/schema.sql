-- =====================================================================
-- TaskFlow — Esquema de Base de Datos SQLite (ACA Desarrollo Web - CUN)
-- Relación 1:N entre PROYECTOS y TAREAS con ON DELETE CASCADE
-- =====================================================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS proyectos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre VARCHAR(100) NOT NULL,
  descripcion TEXT DEFAULT '',
  estado VARCHAR(20) NOT NULL DEFAULT 'activo'
    CHECK (estado IN ('activo', 'pausado', 'completado')),
  fecha_inicio DATE,
  fecha_fin DATE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tareas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  proyecto_id INTEGER NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  descripcion TEXT DEFAULT '',
  prioridad VARCHAR(15) NOT NULL DEFAULT 'media'
    CHECK (prioridad IN ('baja', 'media', 'alta')),
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'en_progreso', 'completada')),
  fecha_limite DATE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (proyecto_id) REFERENCES proyectos(id) ON DELETE CASCADE
);

-- Datos semilla iniciales (solo se insertan si la tabla proyectos está vacía)
INSERT INTO proyectos (nombre, descripcion, estado, fecha_inicio, fecha_fin)
VALUES
  ('Portal Académico CUN', 'Rediseño responsivo del portal de consulta de notas, horarios y trámites estudiantiles.', 'activo', '2026-12-01', '2027-01-20'),
  ('API REST TaskFlow', 'Implementación de endpoints CRUD en Node.js y Express con persistencia en SQLite.', 'activo', '2026-12-10', '2027-01-12'),
  ('Documentación ACA 1', 'Informe de arquitectura cliente-servidor, modelo entidad-relación y cronograma.', 'completado', '2026-12-02', '2026-12-29');

INSERT INTO tareas (proyecto_id, titulo, descripcion, prioridad, estado, fecha_limite)
VALUES
  (1, 'Maquetar vista Dashboard', 'Crear tarjetas KPI y barra de navegación responsiva.', 'alta', 'completada', '2026-12-30'),
  (1, 'Validar formulario en cliente', 'Comprobar campos obligatorios y fechas coherentes.', 'alta', 'en_progreso', '2027-01-03'),
  (2, 'Crear esquema SQL en SQLite', 'Tablas PROYECTOS y TAREAS con ON DELETE CASCADE.', 'alta', 'completada', '2026-12-28'),
  (2, 'Exponer endpoints /api/proyectos', 'Operaciones GET, POST, PUT y DELETE con códigos HTTP.', 'alta', 'pendiente', '2027-01-06'),
  (3, 'Elaborar diagramas y MER', 'Documentación visual para el informe de la Actividad 1.', 'media', 'completada', '2026-12-29');
