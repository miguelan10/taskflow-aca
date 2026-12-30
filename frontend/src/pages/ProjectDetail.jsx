import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Plus, Check, Save } from 'lucide-react';
import { api } from '../services/api.js';
import { ProjectStatusBadge, PriorityBadge, TaskStatusBadge } from '../components/StatusBadge.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';

const EMPTY_TASK = { titulo: '', descripcion: '', prioridad: 'media', estado: 'pendiente', fecha_limite: '' };

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [filter, setFilter] = useState('todas');
  const [taskForm, setTaskForm] = useState(EMPTY_TASK);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskError, setTaskError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'project'|'task', item }

  async function load() {
    try {
      setProject(await api.getProjectById(id));
    } catch {
      navigate('/proyectos');
    }
  }

  useEffect(() => { load(); }, [id]);

  if (!project) return <p className="text-sm text-slate-500">Cargando proyecto...</p>;

  const allTasks = project.tareas || [];
  const tasks = allTasks.filter((t) => filter === 'todas' || t.estado === filter);
  const done = allTasks.filter((t) => t.estado === 'completada').length;
  const pct = allTasks.length ? Math.round((done / allTasks.length) * 100) : 0;

  async function handleTaskSubmit(e) {
    e.preventDefault();
    if (taskForm.titulo.trim().length < 3) {
      setTaskError('El título debe tener al menos 3 caracteres.');
      return;
    }
    setTaskError('');
    const payload = { ...taskForm, titulo: taskForm.titulo.trim(), descripcion: taskForm.descripcion.trim() };
    if (editingTaskId) {
      await api.updateTask(editingTaskId, payload);
      setEditingTaskId(null);
    } else {
      await api.createTask(project.id, payload);
    }
    setTaskForm(EMPTY_TASK);
    load();
  }

  async function cycleTask(task) {
    const next = { pendiente: 'en_progreso', en_progreso: 'completada', completada: 'pendiente' };
    await api.updateTask(task.id, { estado: next[task.estado] || 'pendiente' });
    load();
  }

  function startEditTask(task) {
    setEditingTaskId(task.id);
    setTaskForm({
      titulo: task.titulo || '',
      descripcion: task.descripcion || '',
      prioridad: task.prioridad || 'media',
      estado: task.estado || 'pendiente',
      fecha_limite: task.fecha_limite || '',
    });
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'project') {
      await api.deleteProject(project.id);
      navigate('/proyectos');
    } else {
      await api.deleteTask(deleteTarget.item.id);
      setDeleteTarget(null);
      load();
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/proyectos" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-navy-800">
          <ArrowLeft className="w-4 h-4" /> Volver a proyectos
        </Link>
        <div className="flex items-center gap-2">
          <Link to={`/proyectos/editar/${project.id}`} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700">
            <Pencil className="w-3.5 h-3.5" /> Editar proyecto
          </Link>
          <button type="button" onClick={() => setDeleteTarget({ type: 'project', item: project })} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-medium text-rose-700">
            <Trash2 className="w-3.5 h-3.5" /> Eliminar
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2.5 mb-2">
            <ProjectStatusBadge status={project.estado} />
            <span className="text-xs text-slate-500">{project.fecha_inicio || 'Sin inicio'} → {project.fecha_fin || 'Sin fecha fin'}</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{project.nombre}</h2>
          <p className="text-sm text-slate-600 mt-1.5">{project.descripcion || 'Sin descripción registrada.'}</p>
        </div>
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 min-w-[210px]">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
            <span>Progreso</span>
            <span className="font-bold text-navy-800">{pct}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-cun-green rounded-full" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs text-slate-500 mt-2">{done} de {allTasks.length} tareas completadas</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 h-fit">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">{editingTaskId ? 'Editar tarea' : 'Agregar nueva tarea'}</h3>
          <form onSubmit={handleTaskSubmit} noValidate className="space-y-3.5">
            <div>
              <label htmlFor="tTitulo" className="block text-xs font-medium text-slate-700 mb-1">Título *</label>
              <input id="tTitulo" type="text" maxLength={120} value={taskForm.titulo} onChange={(e) => setTaskForm({ ...taskForm, titulo: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" placeholder="Ej. Validar endpoint POST" />
              {taskError && <p className="text-xs text-rose-600 mt-1">{taskError}</p>}
            </div>
            <div>
              <label htmlFor="tDesc" className="block text-xs font-medium text-slate-700 mb-1">Descripción</label>
              <textarea id="tDesc" rows={2} value={taskForm.descripcion} onChange={(e) => setTaskForm({ ...taskForm, descripcion: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" placeholder="Detalle opcional..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="tPrio" className="block text-xs font-medium text-slate-700 mb-1">Prioridad</label>
                <select id="tPrio" value={taskForm.prioridad} onChange={(e) => setTaskForm({ ...taskForm, prioridad: e.target.value })} className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  <option value="baja">Baja</option>
                  <option value="media">Media</option>
                  <option value="alta">Alta</option>
                </select>
              </div>
              <div>
                <label htmlFor="tEst" className="block text-xs font-medium text-slate-700 mb-1">Estado</label>
                <select id="tEst" value={taskForm.estado} onChange={(e) => setTaskForm({ ...taskForm, estado: e.target.value })} className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  <option value="pendiente">Pendiente</option>
                  <option value="en_progreso">En progreso</option>
                  <option value="completada">Completada</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="tFecha" className="block text-xs font-medium text-slate-700 mb-1">Fecha límite</label>
              <input id="tFecha" type="date" value={taskForm.fecha_limite} onChange={(e) => setTaskForm({ ...taskForm, fecha_limite: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div className="flex gap-2">
              {editingTaskId && (
                <button type="button" onClick={() => { setEditingTaskId(null); setTaskForm(EMPTY_TASK); }} className="flex-1 py-2 rounded-xl text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700">
                  Cancelar
                </button>
              )}
              <button type="submit" className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-cun-green hover:bg-emerald-800 text-white inline-flex items-center justify-center gap-1.5">
                {editingTaskId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {editingTaskId ? 'Actualizar' : 'Agregar tarea'}
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h3 className="text-sm font-semibold text-slate-900">Tareas del proyecto ({tasks.length})</h3>
            <div className="flex flex-wrap gap-1.5">
              {[['todas', 'Todas'], ['pendiente', 'Pendientes'], ['en_progreso', 'En progreso'], ['completada', 'Completadas']].map(([k, lbl]) => (
                <button key={k} type="button" onClick={() => setFilter(k)} className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${filter === k ? 'bg-navy-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {tasks.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
              No hay tareas en esta vista.
            </p>
          ) : (
            <div className="space-y-2.5">
              {tasks.map((t) => (
                <div key={t.id} className={`p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${t.estado === 'completada' ? 'bg-slate-50/70' : 'bg-white'}`}>
                  <div className="flex items-start gap-3 min-w-0">
                    <button type="button" onClick={() => cycleTask(t)} title="Cambiar estado" className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition ${t.estado === 'completada' ? 'bg-cun-green border-cun-green text-white' : t.estado === 'en_progreso' ? 'border-sky-500 bg-sky-50' : 'border-slate-300'}`}>
                      {t.estado === 'completada' && <Check className="w-3 h-3" />}
                    </button>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium ${t.estado === 'completada' ? 'line-through text-slate-400' : 'text-slate-800'}`}>{t.titulo}</p>
                      {t.descripcion && <p className="text-xs text-slate-500 mt-0.5">{t.descripcion}</p>}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <TaskStatusBadge status={t.estado} />
                        <PriorityBadge priority={t.prioridad} />
                        {t.fecha_limite && <span className="text-[11px] text-slate-500">Vence: {t.fecha_limite}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                    <button type="button" onClick={() => startEditTask(t)} title="Editar" className="p-1.5 rounded-lg text-slate-400 hover:text-navy-800 hover:bg-slate-100">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => setDeleteTarget({ type: 'task', item: t })} title="Eliminar" className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={deleteTarget?.type === 'project' ? 'Eliminar proyecto' : 'Eliminar tarea'}
        message={
          deleteTarget?.type === 'project'
            ? `¿Seguro que deseas eliminar "${project.nombre}" y todas sus tareas?`
            : deleteTarget
              ? `¿Deseas eliminar la tarea "${deleteTarget.item.titulo}"?`
              : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
