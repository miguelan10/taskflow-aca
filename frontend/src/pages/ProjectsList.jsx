import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Calendar, ArrowRight } from 'lucide-react';
import { api } from '../services/api.js';
import { ProjectStatusBadge } from '../components/StatusBadge.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';

export default function ProjectsList() {
  const [projects, setProjects] = useState([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('todos');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  async function load() {
    setLoading(true);
    try {
      setProjects(await api.getProjects());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    await api.deleteProject(deleteTarget.id);
    setDeleteTarget(null);
    load();
  }

  const q = query.trim().toLowerCase();
  const filtered = projects.filter((p) => {
    const matchStatus = status === 'todos' || p.estado === status;
    const matchQuery = !q || p.nombre.toLowerCase().includes(q) || (p.descripcion || '').toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Listado de Proyectos</h2>
          <p className="text-sm text-slate-500 mt-0.5">Filtra por estado o busca proyectos para gestionar sus tareas.</p>
        </div>
        <Link to="/proyectos/nuevo" className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white text-sm font-medium shadow-sm transition">
          <Plus className="w-4 h-4" /> Crear proyecto
        </Link>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre o descripción..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700/30"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white sm:w-48"
        >
          <option value="todos">Todos los estados</option>
          <option value="activo">Activo</option>
          <option value="pausado">Pausado</option>
          <option value="completado">Completado</option>
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Cargando proyectos...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500">
          No se encontraron proyectos con ese criterio.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p) => {
            const total = p.tareas_total ?? 0;
            const done = p.tareas_completadas ?? 0;
            const pct = total ? Math.round((done / total) * 100) : 0;
            return (
              <article key={p.id} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <ProjectStatusBadge status={p.estado} />
                    <div className="flex items-center gap-1">
                      <Link to={`/proyectos/editar/${p.id}`} title="Editar" className="p-1.5 rounded-lg text-slate-400 hover:text-navy-800 hover:bg-slate-100">
                        <Pencil className="w-4 h-4" />
                      </Link>
                      <button type="button" onClick={() => setDeleteTarget(p)} title="Eliminar" className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mb-1.5">{p.nombre}</h3>
                  <p className="text-sm text-slate-600 line-clamp-2">{p.descripcion || 'Sin descripción registrada.'}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                    <span>{done} / {total} tareas completadas</span>
                    <span className="font-semibold text-slate-700">{pct}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
                    <div className="h-full bg-navy-800 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {p.fecha_fin || 'Sin fecha fin'}
                    </span>
                    <Link to={`/proyectos/${p.id}`} className="text-xs font-semibold text-navy-700 hover:text-navy-900 inline-flex items-center gap-1">
                      Ver detalle <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Eliminar proyecto"
        message={deleteTarget ? `¿Seguro que deseas eliminar "${deleteTarget.nombre}" y todas sus tareas asociadas?` : ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
