import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, PlusCircle, Menu, X } from 'lucide-react';
import { isMockMode } from '../services/api.js';

const LINKS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/proyectos', label: 'Proyectos', icon: FolderKanban },
  { to: '/proyectos/nuevo', label: 'Nuevo Proyecto', icon: PlusCircle },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const renderLinks = (onNavigate) =>
    LINKS.map(({ to, label, icon: Icon, end }) => (
      <NavLink
        key={to}
        to={to}
        end={end}
        onClick={onNavigate}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
            isActive
              ? 'bg-white text-navy-800 shadow-sm'
              : 'text-slate-200 hover:bg-navy-700 hover:text-white'
          }`
        }
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </NavLink>
    ));

  return (
    <>
      <header className="md:hidden bg-navy-800 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cun-green flex items-center justify-center font-bold text-sm">TF</div>
          <div>
            <span className="font-semibold text-base tracking-tight block leading-none">TaskFlow</span>
            <span className="text-[10px] text-slate-300">CUN · Desarrollo Web</span>
          </div>
        </div>
        <button type="button" onClick={() => setOpen(true)} aria-label="Abrir menú" className="p-2 rounded-lg hover:bg-navy-700">
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {open && (
        <div className="md:hidden fixed inset-0 z-40 bg-slate-900/50" onClick={() => setOpen(false)}>
          <div className="w-64 max-w-[80vw] bg-navy-800 text-white h-full p-5 flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="font-bold text-lg">TaskFlow</span>
                <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar menú" className="p-1.5 rounded-lg hover:bg-navy-700">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1.5">{renderLinks(() => setOpen(false))}</nav>
            </div>
            <p className="text-xs text-slate-300 border-t border-white/10 pt-3">
              Modo: {isMockMode ? 'Datos locales (Mock)' : 'API REST conectada'}
            </p>
          </div>
        </div>
      )}

      <aside className="hidden md:flex md:flex-col md:w-64 bg-navy-800 text-white min-h-screen sticky top-0 h-screen justify-between p-5 shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-8 px-1">
            <div className="w-9 h-9 rounded-xl bg-cun-green flex items-center justify-center font-bold text-base shadow-sm">TF</div>
            <div>
              <h1 className="font-bold text-lg leading-tight">TaskFlow</h1>
              <p className="text-[11px] text-slate-300">CUN · Desarrollo Web</p>
            </div>
          </div>
          <nav className="space-y-1.5">{renderLinks()}</nav>
        </div>

        <div className="pt-4 border-t border-white/10">
          <div className="p-3 rounded-xl bg-navy-900/60 border border-white/10 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {isMockMode ? 'Modo demo (local)' : 'API REST activa'}
            </span>
            <p className="text-slate-300 mt-1">
              {isMockMode ? 'Configura VITE_USE_MOCK=false para conectar al Backend.' : 'Conectado a /api.'}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
