import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, User, Users, ShoppingBag, Car, Heart, Monitor, Shield, LayoutDashboard, Sparkles, CheckCircle2 
} from 'lucide-react';

// Import CRUD components
import AlumnosCRUD from './crud/AlumnosCRUD';
import ProductosCRUD from './crud/ProductosCRUD';
import AutosCRUD from './crud/AutosCRUD';
import MascotasCRUD from './crud/MascotasCRUD';
import ComputadorasCRUD from './crud/ComputadorasCRUD';
import UsuariosCRUD from './crud/UsuariosCRUD';

export default function Dashboard() {
  const { user, logout, fetchWithAuth } = useAuth();
  const [activeTab, setActiveTab] = useState('inicio');

  // Stats for the "Inicio" tab
  const [stats, setStats] = useState({
    alumnos: 0,
    productos: 0,
    autos: 0,
    mascotas: 0,
    computadoras: 0,
    usuarios: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const endpoints = ['/alumnos', '/productos', '/autos', '/mascotas', '/computadoras', '/usuarios'];
      const responses = await Promise.all(
        endpoints.map(ep => fetchWithAuth(ep).then(res => res.json()).catch(() => []))
      );
      
      setStats({
        alumnos: responses[0]?.length || 0,
        productos: responses[1]?.length || 0,
        autos: responses[2]?.length || 0,
        mascotas: responses[3]?.length || 0,
        computadoras: responses[4]?.length || 0,
        usuarios: responses[5]?.length || 0,
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'inicio') {
      fetchStats();
    }
  }, [activeTab]);

  const menuItems = [
    { id: 'inicio', label: 'Inicio / Resumen', icon: LayoutDashboard, color: 'text-slate-400', group: null },
    { id: 'alumnos', label: 'Alumnos', icon: Users, color: 'text-indigo-400', group: 'Nancy y Vanesa' },
    { id: 'productos', label: 'Productos Despensa', icon: ShoppingBag, color: 'text-pink-400', group: 'Sofia y Cinto' },
    { id: 'autos', label: 'Autos', icon: Car, color: 'text-emerald-400', group: 'Enzo y José' },
    { id: 'mascotas', label: 'Mascotas', icon: Heart, color: 'text-rose-400', group: 'Diego y Luis' },
    { id: 'computadoras', label: 'Computadoras', icon: Monitor, color: 'text-cyan-400', group: 'Ximena y Hector' },
    { id: 'usuarios', label: 'Usuarios del Sistema', icon: Shield, color: 'text-purple-400', group: 'Adriana' },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950 text-slate-100">
      
      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-slate-900/60 border-r border-slate-800/80 p-6 flex flex-col justify-between backdrop-blur-md">
        <div className="space-y-8">
          {/* Logo */}
          <div className="flex items-center gap-3 px-2">
            <div className="p-2 bg-indigo-600/10 border border-indigo-500/20 rounded-xl">
              <Sparkles className="h-6 w-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="font-extrabold text-xl leading-none tracking-tight">SISTEMA CRUD</h1>
              <span className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">Proyecto Final Integrador</span>
            </div>
          </div>

          {/* User Welcome */}
          <div className="flex items-center gap-3 p-4 bg-slate-950/40 rounded-2xl border border-slate-800/50">
            <div className="p-2.5 bg-slate-800 rounded-xl text-slate-400">
              <User size={18} />
            </div>
            <div className="overflow-hidden">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Conectado como</p>
              <h4 className="font-bold text-white text-sm truncate">{user?.nombre}</h4>
              <span className="inline-block text-[10px] text-indigo-400 font-medium px-2 py-0.5 bg-indigo-500/10 rounded-full mt-0.5">
                {user?.rol}
              </span>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-1">
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider px-2.5 mb-2">Módulos</span>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-3 rounded-xl transition text-left group ${
                    isActive 
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' 
                      : 'hover:bg-slate-800/40 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} className={isActive ? 'text-white' : item.color} />
                    <span className="text-sm font-semibold">{item.label}</span>
                  </div>
                  {item.group && !isActive && (
                    <span className="text-[9px] text-slate-600 group-hover:text-slate-400 bg-slate-950/40 px-2 py-0.5 rounded-full transition font-mono border border-slate-900">
                      {item.group.split(' ')[0]}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition mt-8"
        >
          <LogOut size={18} className="text-red-500" />
          <span className="text-sm font-semibold">Cerrar Sesión</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 max-w-6xl mx-auto w-full overflow-y-auto">
        {activeTab === 'inicio' && (
          <div className="space-y-8">
            {/* Home Welcome */}
            <div className="bg-gradient-to-r from-indigo-900/40 via-purple-900/20 to-slate-900/30 p-8 rounded-3xl border border-indigo-500/10 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <Sparkles size={120} className="text-indigo-400" />
              </div>
              <h2 className="text-3xl font-extrabold text-white">¡Bienvenido al Panel de Control!</h2>
              <p className="text-slate-300 mt-2 max-w-2xl text-sm leading-relaxed">
                Este sistema unifica los proyectos CRUD de los 6 equipos asignados. Puedes navegar por cada módulo utilizando el menú lateral para registrar, buscar, editar y eliminar datos del sistema.
              </p>
              <div className="flex flex-wrap gap-4 mt-6">
                <span className="flex items-center gap-1.5 text-xs text-indigo-300 bg-indigo-500/10 px-3.5 py-1.5 rounded-full border border-indigo-500/20">
                  <CheckCircle2 size={14} /> Frontend en Vercel
                </span>
                <span className="flex items-center gap-1.5 text-xs text-emerald-300 bg-emerald-500/10 px-3.5 py-1.5 rounded-full border border-emerald-500/20">
                  <CheckCircle2 size={14} /> BD en PostgreSQL (Railway)
                </span>
                <span className="flex items-center gap-1.5 text-xs text-purple-300 bg-purple-500/10 px-3.5 py-1.5 rounded-full border border-purple-500/20">
                  <CheckCircle2 size={14} /> Backend en Express (Railway)
                </span>
              </div>
            </div>

            {/* Stats Cards */}
            <div>
              <h3 className="text-lg font-bold text-slate-400 mb-4 px-2">Estado del Inventario y Base de Datos</h3>
              
              {statsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-32 bg-slate-900/40 border border-slate-800/80 rounded-2xl animate-pulse"></div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  
                  {/* Card 1: Alumnos */}
                  <button 
                    onClick={() => setActiveTab('alumnos')}
                    className="glass-card p-6 rounded-2xl text-left focus:outline-none"
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                        <Users className="h-6 w-6 text-indigo-400" />
                      </div>
                      <span className="text-[10px] font-semibold text-indigo-400/80 bg-indigo-500/5 px-2.5 py-1 rounded-full font-mono uppercase">
                        Nancy y Vanesa
                      </span>
                    </div>
                    <div className="mt-4">
                      <h4 className="text-3xl font-extrabold text-white font-mono">{stats.alumnos}</h4>
                      <p className="text-slate-400 text-xs mt-1">Alumnos Registrados</p>
                    </div>
                  </button>

                  {/* Card 2: Productos */}
                  <button 
                    onClick={() => setActiveTab('productos')}
                    className="glass-card p-6 rounded-2xl text-left focus:outline-none"
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-pink-500/10 rounded-xl border border-pink-500/20">
                        <ShoppingBag className="h-6 w-6 text-pink-400" />
                      </div>
                      <span className="text-[10px] font-semibold text-pink-400/80 bg-pink-500/5 px-2.5 py-1 rounded-full font-mono uppercase">
                        Sofia y Cinto
                      </span>
                    </div>
                    <div className="mt-4">
                      <h4 className="text-3xl font-extrabold text-white font-mono">{stats.productos}</h4>
                      <p className="text-slate-400 text-xs mt-1">Productos en Despensa</p>
                    </div>
                  </button>

                  {/* Card 3: Autos */}
                  <button 
                    onClick={() => setActiveTab('autos')}
                    className="glass-card p-6 rounded-2xl text-left focus:outline-none"
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                        <Car className="h-6 w-6 text-emerald-400" />
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-400/80 bg-emerald-500/5 px-2.5 py-1 rounded-full font-mono uppercase">
                        Enzo y José
                      </span>
                    </div>
                    <div className="mt-4">
                      <h4 className="text-3xl font-extrabold text-white font-mono">{stats.autos}</h4>
                      <p className="text-slate-400 text-xs mt-1">Vehículos en Catálogo</p>
                    </div>
                  </button>

                  {/* Card 4: Mascotas */}
                  <button 
                    onClick={() => setActiveTab('mascotas')}
                    className="glass-card p-6 rounded-2xl text-left focus:outline-none"
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20">
                        <Heart className="h-6 w-6 text-rose-400" />
                      </div>
                      <span className="text-[10px] font-semibold text-rose-400/80 bg-rose-500/5 px-2.5 py-1 rounded-full font-mono uppercase">
                        Diego y Luis
                      </span>
                    </div>
                    <div className="mt-4">
                      <h4 className="text-3xl font-extrabold text-white font-mono">{stats.mascotas}</h4>
                      <p className="text-slate-400 text-xs mt-1">Mascotas Registradas</p>
                    </div>
                  </button>

                  {/* Card 5: Computadoras */}
                  <button 
                    onClick={() => setActiveTab('computadoras')}
                    className="glass-card p-6 rounded-2xl text-left focus:outline-none"
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-cyan-500/10 rounded-xl border border-cyan-500/20">
                        <Monitor className="h-6 w-6 text-cyan-400" />
                      </div>
                      <span className="text-[10px] font-semibold text-cyan-400/80 bg-cyan-500/5 px-2.5 py-1 rounded-full font-mono uppercase">
                        Ximena y Hector
                      </span>
                    </div>
                    <div className="mt-4">
                      <h4 className="text-3xl font-extrabold text-white font-mono">{stats.computadoras}</h4>
                      <p className="text-slate-400 text-xs mt-1">Computadoras en Inventario</p>
                    </div>
                  </button>

                  {/* Card 6: Usuarios */}
                  <button 
                    onClick={() => setActiveTab('usuarios')}
                    className="glass-card p-6 rounded-2xl text-left focus:outline-none"
                  >
                    <div className="flex justify-between items-start">
                      <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20">
                        <Shield className="h-6 w-6 text-purple-400" />
                      </div>
                      <span className="text-[10px] font-semibold text-purple-400/80 bg-purple-500/5 px-2.5 py-1 rounded-full font-mono uppercase">
                        Adriana
                      </span>
                    </div>
                    <div className="mt-4">
                      <h4 className="text-3xl font-extrabold text-white font-mono">{stats.usuarios}</h4>
                      <p className="text-slate-400 text-xs mt-1">Cuentas de Usuarios</p>
                    </div>
                  </button>

                </div>
              )}
            </div>
          </div>
        )}

        {/* Mount Active CRUD Tab */}
        {activeTab === 'alumnos' && <AlumnosCRUD />}
        {activeTab === 'productos' && <ProductosCRUD />}
        {activeTab === 'autos' && <AutosCRUD />}
        {activeTab === 'mascotas' && <MascotasCRUD />}
        {activeTab === 'computadoras' && <ComputadorasCRUD />}
        {activeTab === 'usuarios' && <UsuariosCRUD />}
      </main>
    </div>
  );
}
