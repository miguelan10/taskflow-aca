import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderOpen, Clock, Loader, TrendingUp } from 'lucide-react';
import { api } from '../services/api.js';
import { PriorityBadge } from '../components/StatusBadge.jsx';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [p, t] = await Promise.all([api.getProjects(), api.getAllTasks()]);
        setProjects(p);
        setTasks(t);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Cargando indicadores...</p>;
  if (error) return <div className="p-4 rounded-xl bg-rose-50 text-rose-700 text-sm border border-rose-200">Error: {error}</div>;

  const activeProjects = projects.filter((p) => p.estado === 'activo').length;
  const pending = tasks.filter((t) => t.estado === 'pendiente').length;
  const inProgress = tasks.filter((t) => t.estado === 'en_progreso').length;
  const done = tasks.filter((t) => t.estado === 'completada').length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  const upcoming = tasks
    .filter((t) => t.estado !== 'completada')
    .sort((a, b) => (a.fecha_limite || '9999-12-31').localeCompare(b.fecha_limite || '9999-12-31'))
    .slice(0, 5);

  const projectMap = Object.fromEntries(projects.map((p) => [p.id, p.nombre]));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Inicio / Dashboard</h2>
          <p className="text-sm text-slate-500 mt-0.5">Resumen general de proyectos activos, avance y próximas entregas.</p>
        </div>
        <Link to="/proyectos/nuevo" className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-white text-sm font-medium shadow-sm transition">
          <Plus className="w-4 h-4" /> Nuevo proyecto
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard label="Proyectos activos" value={activeProjects} sub={`de ${projects.length} registrados`} icon={FolderOpen} iconCls="bg-navy-50 text-navy-800" />
        <KpiCard label="Tareas pendientes" value={pending} sub="por iniciar" icon={Clock} iconCls="bg-amber-50 text-amber-600" />
        <KpiCard label="En progreso" value={inProgress} sub="en ejecución" icon={Loader} iconCls="bg-sky-50 text-sky-600" />
        <KpiCard label="Avance global" value={`${pct}%`} sub={`${done} de ${tasks.length} completadas`} icon={TrendingUp} iconCls="bg-cun-light text-cun-green" progress={pct} />
      </div>

      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Próximas tareas por vencer</h3>
            <p className="text-xs text-slate-500">Haz clic para abrir el proyecto correspondiente</p>
          </div>
          <Link to="/proyectos" className="text-xs font-medium text-navy-700 hover:underline">Ver todos</Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">No hay tareas pendientes por vencer.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {upcoming.map((t) => (
              <Link key={t.id} to={`/proyectos/${t.proyecto_id}`} className="py-3 px-2 -mx-2 rounded-xl hover:bg-slate-50 transition flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{t.titulo}</p>
                  <p className="text-xs text-slate-500 truncate">{projectMap[t.proyecto_id] || 'Proyecto'}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <PriorityBadge priority={t.prioridad} />
                  <span className="text-xs text-slate-500 hidden sm:inline">{t.fecha_limite || 'Sin fecha'}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub, icon: Icon, iconCls, progress }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <span className={`p-2 rounded-lg ${iconCls}`}><Icon className="w-4 h-4" /></span>
      </div>
      <p className="text-2xl sm:text-3xl font-bold text-slate-900">{value}</p>
      {typeof progress === 'number' ? (
        <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
          <div className="h-full bg-cun-green rounded-full" style={{ width: `${progress}%` }} />
        </div>
      ) : (
        <p className="text-xs text-slate-500 mt-1">{sub}</p>
      )}
    </div>
  );
}
