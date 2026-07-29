import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Plus, Edit2, Trash2, Search, UserCheck, X, RefreshCw } from 'lucide-react';

export default function AlumnosCRUD() {
  const { fetchWithAuth } = useAuth();
  const [alumnos, setAlumnos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form State
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [codigoEstudiante, setCodigoEstudiante] = useState('');

  const fetchAlumnos = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchWithAuth('/alumnos');
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al obtener alumnos');
      setAlumnos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlumnos();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setNombre('');
    setApellido('');
    setEmail('');
    setTelefono('');
    setCodigoEstudiante('');
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (alumno) => {
    setEditingId(alumno.id);
    setNombre(alumno.nombre);
    setApellido(alumno.apellido);
    setEmail(alumno.email);
    setTelefono(alumno.telefono || '');
    setCodigoEstudiante(alumno.codigo_estudiante);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      nombre,
      apellido,
      email,
      telefono,
      codigo_estudiante: codigoEstudiante,
    };

    try {
      let res;
      if (editingId) {
        res = await fetchWithAuth(`/alumnos/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetchWithAuth('/alumnos', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al guardar alumno');

      setShowModal(false);
      fetchAlumnos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este alumno?')) return;
    try {
      const res = await fetchWithAuth(`/alumnos/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al eliminar alumno');
      fetchAlumnos();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredAlumnos = alumnos.filter(al => 
    `${al.nombre} ${al.apellido}`.toLowerCase().includes(search.toLowerCase()) ||
    al.codigo_estudiante.toLowerCase().includes(search.toLowerCase()) ||
    al.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Integrantes Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <div>
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">Módulo Responsable</span>
          <h2 className="text-2xl font-bold text-white mt-1">CRUD de Alumnos</h2>
          <p className="text-slate-400 text-sm mt-1">Desarrollado por: <strong className="text-slate-300">Nancy y Vanesa</strong></p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 px-5 rounded-xl transition shadow-lg hover:shadow-indigo-500/10 active:scale-[0.98]"
        >
          <Plus size={18} /> Agregar Alumno
        </button>
      </div>

      {/* Control bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-900/20 p-4 rounded-xl border border-slate-800/50">
        <div className="relative w-full sm:max-w-xs">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Buscar por nombre, código o email..."
            className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={fetchAlumnos}
          className="p-2.5 bg-slate-800/50 hover:bg-slate-800 rounded-xl border border-slate-700/50 text-slate-400 hover:text-white transition"
          title="Recargar lista"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 text-sm">Cargando alumnos...</p>
        </div>
      ) : filteredAlumnos.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/20 rounded-2xl border border-dashed border-slate-800">
          <UserCheck className="mx-auto h-12 w-12 text-slate-600 mb-3" />
          <p className="text-slate-400 font-medium">No se encontraron alumnos</p>
          <p className="text-slate-600 text-xs mt-1">Crea un registro de alumno para empezar</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800/60 bg-slate-900/10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/60 text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-800/80">
                <th className="py-4 px-6">Código</th>
                <th className="py-4 px-6">Nombre Completo</th>
                <th className="py-4 px-6">Email</th>
                <th className="py-4 px-6">Teléfono</th>
                <th className="py-4 px-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-sm text-slate-300">
              {filteredAlumnos.map((alumno) => (
                <tr key={alumno.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="py-4 px-6 font-mono text-indigo-400 font-medium">{alumno.codigo_estudiante}</td>
                  <td className="py-4 px-6 font-semibold text-white">{alumno.nombre} {alumno.apellido}</td>
                  <td className="py-4 px-6">{alumno.email}</td>
                  <td className="py-4 px-6 text-slate-400">{alumno.telefono || '—'}</td>
                  <td className="py-4 px-6 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(alumno)}
                      className="p-2 hover:bg-indigo-500/10 rounded-lg text-indigo-400 hover:text-indigo-300 transition"
                      title="Editar"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(alumno.id)}
                      className="p-2 hover:bg-red-500/10 rounded-lg text-red-400 hover:text-red-300 transition"
                      title="Eliminar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
              <h3 className="font-bold text-lg text-white">
                {editingId ? 'Editar Alumno' : 'Agregar Nuevo Alumno'}
              </h3>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white transition"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mx-6 mt-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Nombre</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Nancy"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-indigo-500 text-sm transition"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Apellido</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Gomez"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-indigo-500 text-sm transition"
                    value={apellido}
                    onChange={(e) => setApellido(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Código de Estudiante</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. ALU001"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-indigo-500 text-sm font-mono transition"
                  value={codigoEstudiante}
                  onChange={(e) => setCodigoEstudiante(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  placeholder="nancy@correo.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-indigo-500 text-sm transition"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Teléfono (Opcional)</label>
                <input
                  type="tel"
                  placeholder="555-0101"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-indigo-500 text-sm transition"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2 px-4 rounded-xl text-sm transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 px-4 rounded-xl text-sm transition shadow-lg hover:shadow-indigo-500/10"
                >
                  {editingId ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
