const PROJECT_STATUSES = ['activo', 'pausado', 'completado'];
const TASK_PRIORITIES = ['baja', 'media', 'alta'];
const TASK_STATUSES = ['pendiente', 'en_progreso', 'completada'];

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

function validateProject(body, isPartial = false) {
  const errors = [];
  const nombre = body.nombre !== undefined ? String(body.nombre).trim() : undefined;
  const descripcion = body.descripcion !== undefined ? String(body.descripcion).trim() : '';
  const estado = body.estado !== undefined ? String(body.estado).trim() : (isPartial ? undefined : 'activo');
  const fecha_inicio = body.fecha_inicio ? String(body.fecha_inicio).trim() : null;
  const fecha_fin = body.fecha_fin ? String(body.fecha_fin).trim() : null;

  if (!isPartial || nombre !== undefined) {
    if (!nombre || nombre.length < 3 || nombre.length > 100) {
      errors.push('El campo nombre es obligatorio y debe tener entre 3 y 100 caracteres.');
    }
  }
  if (estado !== undefined && !PROJECT_STATUSES.includes(estado)) {
    errors.push(`Estado inválido. Valores permitidos: ${PROJECT_STATUSES.join(', ')}.`);
  }
  if (fecha_inicio && fecha_fin && fecha_fin < fecha_inicio) {
    errors.push('La fecha_fin no puede ser anterior a la fecha_inicio.');
  }

  return {
    valid: errors.length === 0,
    errors,
    data: { nombre, descripcion, estado, fecha_inicio, fecha_fin },
  };
}

function validateTask(body, isPartial = false) {
  const errors = [];
  const titulo = body.titulo !== undefined ? String(body.titulo).trim() : undefined;
  const descripcion = body.descripcion !== undefined ? String(body.descripcion).trim() : undefined;
  const prioridad = body.prioridad !== undefined ? String(body.prioridad).trim() : (isPartial ? undefined : 'media');
  const estado = body.estado !== undefined ? String(body.estado).trim() : (isPartial ? undefined : 'pendiente');
  const fecha_limite = body.fecha_limite !== undefined
    ? (body.fecha_limite ? String(body.fecha_limite).trim() : null)
    : undefined;

  if (!isPartial || titulo !== undefined) {
    if (!titulo || titulo.length < 3 || titulo.length > 120) {
      errors.push('El campo titulo es obligatorio y debe tener entre 3 y 120 caracteres.');
    }
  }
  if (prioridad !== undefined && !TASK_PRIORITIES.includes(prioridad)) {
    errors.push(`Prioridad inválida. Valores permitidos: ${TASK_PRIORITIES.join(', ')}.`);
  }
  if (estado !== undefined && !TASK_STATUSES.includes(estado)) {
    errors.push(`Estado inválido. Valores permitidos: ${TASK_STATUSES.join(', ')}.`);
  }

  return {
    valid: errors.length === 0,
    errors,
    data: { titulo, descripcion, prioridad, estado, fecha_limite },
  };
}

module.exports = {
  parseId,
  validateProject,
  validateTask,
};
