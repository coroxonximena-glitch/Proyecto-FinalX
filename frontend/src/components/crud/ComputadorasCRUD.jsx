import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Plus, Edit2, Trash2, Search, Monitor, X, RefreshCw } from 'lucide-react';

export default function ComputadorasCRUD() {
  const { fetchWithAuth } = useAuth();
  const [computadoras, setComputadoras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form State
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [procesador, setProcesador] = useState('');
  const [ram, setRam] = useState('');
  const [almacenamiento, setAlmacenamiento] = useState('');
  const [precio, setPrecio] = useState('');

  const fetchComputadoras = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchWithAuth('/computadoras');
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al obtener computadoras');
      setComputadoras(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComputadoras();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setMarca('');
    setModelo('');
    setProcesador('');
    setRam('');
    setAlmacenamiento('');
    setPrecio('');
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (comp) => {
    setEditingId(comp.id);
    setMarca(comp.marca);
    setModelo(comp.modelo);
    setProcesador(comp.procesador);
    setRam(comp.ram);
    setAlmacenamiento(comp.almacenamiento);
    setPrecio(comp.precio);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      marca,
      modelo,
      procesador,
      ram,
      almacenamiento,
      precio: parseFloat(precio)
    };

    try {
      let res;
      if (editingId) {
        res = await fetchWithAuth(`/computadoras/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetchWithAuth('/computadoras', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al guardar computadora');

      setShowModal(false);
      fetchComputadoras();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta computadora?')) return;
    try {
      const res = await fetchWithAuth(`/computadoras/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al eliminar computadora');
      fetchComputadoras();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredComputadoras = computadoras.filter(comp => 
    comp.marca.toLowerCase().includes(search.toLowerCase()) ||
    comp.modelo.toLowerCase().includes(search.toLowerCase()) ||
    comp.procesador.toLowerCase().includes(search.toLowerCase()) ||
    comp.ram.toLowerCase().includes(search.toLowerCase()) ||
    comp.almacenamiento.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Integrantes Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <div>
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">Módulo Responsable</span>
          <h2 className="text-2xl font-bold text-white mt-1">Computadoras</h2>
          <p className="text-slate-400 text-sm mt-1">Desarrollado por: <strong className="text-slate-300">Ximena y Hector</strong></p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white font-medium py-2.5 px-5 rounded-xl transition shadow-lg hover:shadow-cyan-500/10 active:scale-[0.98]"
        >
          <Plus size={18} /> Agregar Computadora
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
            placeholder="Buscar por marca, procesador, ram..."
            className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-sm transition"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={fetchComputadoras}
          className="p-2.5 bg-slate-800/50 hover:bg-slate-800 rounded-xl border border-slate-700/50 text-slate-400 hover:text-white transition"
          title="Recargar lista"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 text-sm">Cargando inventario de computadoras...</p>
        </div>
      ) : filteredComputadoras.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/20 rounded-2xl border border-dashed border-slate-800">
          <Monitor className="mx-auto h-12 w-12 text-slate-600 mb-3" />
          <p className="text-slate-400 font-medium">No se encontraron computadoras</p>
          <p className="text-slate-600 text-xs mt-1">Crea un registro de computadora para empezar</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800/60 bg-slate-900/10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/60 text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-800/80">
                <th className="py-4 px-6">Equipo</th>
                <th className="py-4 px-6">Procesador</th>
                <th className="py-4 px-6">RAM</th>
                <th className="py-4 px-6">Almacenamiento</th>
                <th className="py-4 px-6">Precio</th>
                <th className="py-4 px-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-sm text-slate-300">
              {filteredComputadoras.map((comp) => (
                <tr key={comp.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="py-4 px-6">
                    <div className="font-semibold text-white">{comp.marca}</div>
                    <div className="text-slate-400 text-xs">{comp.modelo}</div>
                  </td>
                  <td className="py-4 px-6 text-slate-300">{comp.procesador}</td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-800 text-cyan-400 text-xs font-mono border border-slate-700">
                      {comp.ram}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-300 font-mono">{comp.almacenamiento}</td>
                  <td className="py-4 px-6 font-mono text-white font-medium">${parseFloat(comp.precio).toFixed(2)}</td>
                  <td className="py-4 px-6 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(comp)}
                      className="p-2 hover:bg-cyan-500/10 rounded-lg text-cyan-400 hover:text-cyan-300 transition"
                      title="Editar"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(comp.id)}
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
                {editingId ? 'Editar Computadora' : 'Agregar Computadora'}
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
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Marca</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. HP, Dell, Apple"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm transition"
                    value={marca}
                    onChange={(e) => setMarca(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Modelo</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Pavilion, MacBook Pro"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm transition"
                    value={modelo}
                    onChange={(e) => setModelo(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Procesador</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Intel Core i7, AMD Ryzen 5, Apple M3"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm transition"
                  value={procesador}
                  onChange={(e) => setProcesador(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Memoria RAM</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. 16GB, 8GB"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm transition"
                    value={ram}
                    onChange={(e) => setRam(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Almacenamiento</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. 512GB SSD, 1TB HDD"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm transition"
                    value={almacenamiento}
                    onChange={(e) => setAlmacenamiento(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Precio ($)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  min="0"
                  placeholder="Ej. 999.99"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-cyan-500 text-sm transition"
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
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
                  className="bg-cyan-600 hover:bg-cyan-500 text-white font-medium py-2 px-4 rounded-xl text-sm transition shadow-lg hover:shadow-cyan-500/10"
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
