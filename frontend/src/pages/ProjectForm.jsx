import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { api } from '../services/api.js';

export default function ProjectForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    estado: 'activo',
    fecha_inicio: '',
    fecha_fin: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditing) return;
    api.getProjectById(id).then((data) => {
      setForm({
        nombre: data.nombre || '',
        descripcion: data.descripcion || '',
        estado: data.estado || 'activo',
        fecha_inicio: data.fecha_inicio || '',
        fecha_fin: data.fecha_fin || '',
      });
    });
  }, [id, isEditing]);

  function validate() {
    const next = {};
    if (form.nombre.trim().length < 3) {
      next.nombre = 'El nombre debe tener al menos 3 caracteres.';
    }
    if (form.fecha_inicio && form.fecha_fin && form.fecha_fin < form.fecha_inicio) {
      next.fecha_fin = 'La fecha fin no puede ser anterior a la fecha de inicio.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = { ...form, nombre: form.nombre.trim(), descripcion: form.descripcion.trim() };
      if (isEditing) {
        await api.updateProject(id, payload);
        navigate(`/proyectos/${id}`);
      } else {
        const created = await api.createProject(payload);
        navigate(`/proyectos/${created.id}`);
      }
    } catch (err) {
      setErrors({ general: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/proyectos" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-navy-800 mb-4">
        <ArrowLeft className="w-4 h-4" /> Volver al listado
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
        <h2 className="text-xl font-bold text-slate-900">{isEditing ? 'Editar proyecto' : 'Crear nuevo proyecto'}</h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">Los campos con <span className="text-rose-500">*</span> son obligatorios y se validan antes de enviar.</p>

        {errors.general && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-sm border border-rose-200">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium text-slate-700 mb-1.5">
              Nombre del proyecto <span className="text-rose-500">*</span>
            </label>
            <input
              id="nombre"
              type="text"
              maxLength={100}
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej. Sistema de Reservas Web"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700/30"
            />
            {errors.nombre && <p className="text-xs text-rose-600 mt-1">{errors.nombre}</p>}
          </div>

          <div>
            <label htmlFor="descripcion" className="block text-sm font-medium text-slate-700 mb-1.5">Descripción</label>
            <textarea
              id="descripcion"
              rows={3}
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              placeholder="Resumen del alcance..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700/30"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="estado" className="block text-sm font-medium text-slate-700 mb-1.5">Estado</label>
              <select
                id="estado"
                value={form.estado}
                onChange={(e) => setForm({ ...form, estado: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="activo">Activo</option>
                <option value="pausado">Pausado</option>
                <option value="completado">Completado</option>
              </select>
            </div>
            <div>
              <label htmlFor="fecha_inicio" className="block text-sm font-medium text-slate-700 mb-1.5">Fecha inicio</label>
              <input
                id="fecha_inicio"
                type="date"
                value={form.fecha_inicio}
                onChange={(e) => setForm({ ...form, fecha_inicio: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="fecha_fin" className="block text-sm font-medium text-slate-700 mb-1.5">Fecha fin</label>
              <input
                id="fecha_fin"
                type="date"
                value={form.fecha_fin}
                onChange={(e) => setForm({ ...form, fecha_fin: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              {errors.fecha_fin && <p className="text-xs text-rose-600 mt-1">{errors.fecha_fin}</p>}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Link to="/proyectos" className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition">
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-navy-800 hover:bg-navy-700 disabled:opacity-60 transition inline-flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> {isEditing ? 'Guardar cambios' : 'Crear proyecto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
