import React from 'react';

export function ProjectStatusBadge({ status }) {
  const styles = {
    activo: ['Activo', 'bg-emerald-50 text-emerald-700 border-emerald-200'],
    pausado: ['Pausado', 'bg-amber-50 text-amber-700 border-amber-200'],
    completado: ['Completado', 'bg-blue-50 text-blue-700 border-blue-200'],
  };
  const [label, cls] = styles[status] || [status, 'bg-slate-100 text-slate-700 border-slate-200'];
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}`}>{label}</span>;
}

export function PriorityBadge({ priority }) {
  const styles = {
    alta: ['Alta', 'bg-rose-50 text-rose-700 border-rose-200'],
    media: ['Media', 'bg-amber-50 text-amber-700 border-amber-200'],
    baja: ['Baja', 'bg-slate-100 text-slate-600 border-slate-200'],
  };
  const [label, cls] = styles[priority] || [priority, 'bg-slate-100 text-slate-700 border-slate-200'];
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border ${cls}`}>{label}</span>;
}

export function TaskStatusBadge({ status }) {
  const styles = {
    pendiente: ['Pendiente', 'bg-slate-100 text-slate-700'],
    en_progreso: ['En progreso', 'bg-sky-100 text-sky-800'],
    completada: ['Completada', 'bg-emerald-100 text-emerald-800'],
  };
  const [label, cls] = styles[status] || [status, 'bg-slate-100 text-slate-700'];
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${cls}`}>{label}</span>;
}
