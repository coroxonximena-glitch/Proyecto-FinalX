import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Plus, Edit2, Trash2, Search, Heart, X, RefreshCw } from 'lucide-react';

export default function MascotasCRUD() {
  const { fetchWithAuth } = useAuth();
  const [mascotas, setMascotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form State
  const [nombre, setNombre] = useState('');
  const [especie, setEspecie] = useState('');
  const [raza, setRaza] = useState('');
  const [edad, setEdad] = useState('');
  const [nombreDuenio, setNombreDuenio] = useState('');

  const fetchMascotas = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchWithAuth('/mascotas');
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al obtener mascotas');
      setMascotas(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMascotas();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setNombre('');
    setEspecie('');
    setRaza('');
    setEdad('');
    setNombreDuenio('');
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (mascota) => {
    setEditingId(mascota.id);
    setNombre(mascota.nombre);
    setEspecie(mascota.especie);
    setRaza(mascota.raza || '');
    setEdad(mascota.edad || '');
    setNombreDuenio(mascota.nombre_duenio);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      nombre,
      especie,
      raza: raza || null,
      edad: edad ? parseInt(edad) : null,
      nombre_duenio: nombreDuenio
    };

    try {
      let res;
      if (editingId) {
        res = await fetchWithAuth(`/mascotas/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetchWithAuth('/mascotas', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al guardar mascota');

      setShowModal(false);
      fetchMascotas();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta mascota?')) return;
    try {
      const res = await fetchWithAuth(`/mascotas/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al eliminar mascota');
      fetchMascotas();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredMascotas = mascotas.filter(mascota => 
    mascota.nombre.toLowerCase().includes(search.toLowerCase()) ||
    mascota.especie.toLowerCase().includes(search.toLowerCase()) ||
    mascota.nombre_duenio.toLowerCase().includes(search.toLowerCase()) ||
    (mascota.raza && mascota.raza.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Integrantes Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <div>
          <span className="text-xs font-semibold text-rose-400 uppercase tracking-widest">Módulo Responsable</span>
          <h2 className="text-2xl font-bold text-white mt-1">CRUD de Mascotas</h2>
          <p className="text-slate-400 text-sm mt-1">Desarrollado por: <strong className="text-slate-300">Diego y Luis</strong></p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-medium py-2.5 px-5 rounded-xl transition shadow-lg hover:shadow-rose-500/10 active:scale-[0.98]"
        >
          <Plus size={18} /> Agregar Mascota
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
            placeholder="Buscar por nombre, especie, dueño..."
            className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 text-sm transition"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={fetchMascotas}
          className="p-2.5 bg-slate-800/50 hover:bg-slate-800 rounded-xl border border-slate-700/50 text-slate-400 hover:text-white transition"
          title="Recargar lista"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-rose-500/20 border-t-rose-500 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 text-sm">Cargando registro de mascotas...</p>
        </div>
      ) : filteredMascotas.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/20 rounded-2xl border border-dashed border-slate-800">
          <Heart className="mx-auto h-12 w-12 text-slate-600 mb-3" />
          <p className="text-slate-400 font-medium">No se encontraron mascotas</p>
          <p className="text-slate-600 text-xs mt-1">Crea un registro de mascota para empezar</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800/60 bg-slate-900/10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/60 text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-800/80">
                <th className="py-4 px-6">Mascota</th>
                <th className="py-4 px-6">Especie</th>
                <th className="py-4 px-6">Raza</th>
                <th className="py-4 px-6">Edad (Años)</th>
                <th className="py-4 px-6">Dueño</th>
                <th className="py-4 px-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-sm text-slate-300">
              {filteredMascotas.map((mascota) => (
                <tr key={mascota.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="py-4 px-6 font-semibold text-white">{mascota.nombre}</td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-400/10 text-rose-400 border border-rose-400/20">
                      {mascota.especie}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-300">{mascota.raza || '—'}</td>
                  <td className="py-4 px-6 text-slate-400 font-mono">{mascota.edad !== null ? `${mascota.edad} años` : '—'}</td>
                  <td className="py-4 px-6 font-medium text-slate-300">{mascota.nombre_duenio}</td>
                  <td className="py-4 px-6 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(mascota)}
                      className="p-2 hover:bg-rose-500/10 rounded-lg text-rose-400 hover:text-rose-300 transition"
                      title="Editar"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(mascota.id)}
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
                {editingId ? 'Editar Mascota' : 'Agregar Nueva Mascota'}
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
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Nombre de la Mascota</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Firulais"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-rose-500 text-sm transition"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Especie</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Perro, Gato, Loro"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-rose-500 text-sm transition"
                    value={especie}
                    onChange={(e) => setEspecie(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Raza (Opcional)</label>
                  <input
                    type="text"
                    placeholder="Ej. Golden Retriever"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-rose-500 text-sm transition"
                    value={raza}
                    onChange={(e) => setRaza(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Edad (Opcional)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Ej. 3"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-rose-500 text-sm transition"
                    value={edad}
                    onChange={(e) => setEdad(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Nombre del Dueño</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Diego"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-rose-500 text-sm transition"
                  value={nombreDuenio}
                  onChange={(e) => setNombreDuenio(e.target.value)}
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
                  className="bg-rose-600 hover:bg-rose-500 text-white font-medium py-2 px-4 rounded-xl text-sm transition shadow-lg hover:shadow-rose-500/10"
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
