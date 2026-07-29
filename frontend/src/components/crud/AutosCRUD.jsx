import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Plus, Edit2, Trash2, Search, Car, X, RefreshCw } from 'lucide-react';

export default function AutosCRUD() {
  const { fetchWithAuth } = useAuth();
  const [autos, setAutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form State
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [color, setColor] = useState('');
  const [precio, setPrecio] = useState('');
  const [placa, setPlaca] = useState('');

  const fetchAutos = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchWithAuth('/autos');
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al obtener autos');
      setAutos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAutos();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setMarca('');
    setModelo('');
    setAnio(new Date().getFullYear());
    setColor('');
    setPrecio('');
    setPlaca('');
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (auto) => {
    setEditingId(auto.id);
    setMarca(auto.marca);
    setModelo(auto.modelo);
    setAnio(auto.anio);
    setColor(auto.color);
    setPrecio(auto.precio);
    setPlaca(auto.placa);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      marca,
      modelo,
      anio: parseInt(anio),
      color,
      precio: parseFloat(precio),
      placa: placa.toUpperCase()
    };

    try {
      let res;
      if (editingId) {
        res = await fetchWithAuth(`/autos/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetchWithAuth('/autos', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al guardar auto');

      setShowModal(false);
      fetchAutos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este auto?')) return;
    try {
      const res = await fetchWithAuth(`/autos/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al eliminar auto');
      fetchAutos();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredAutos = autos.filter(auto => 
    auto.marca.toLowerCase().includes(search.toLowerCase()) ||
    auto.modelo.toLowerCase().includes(search.toLowerCase()) ||
    auto.placa.toLowerCase().includes(search.toLowerCase()) ||
    auto.color.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Integrantes Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <div>
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">Módulo Responsable</span>
          <h2 className="text-2xl font-bold text-white mt-1">CRUD de Autos</h2>
          <p className="text-slate-400 text-sm mt-1">Desarrollado por: <strong className="text-slate-300">Enzo y José</strong></p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-5 rounded-xl transition shadow-lg hover:shadow-emerald-500/10 active:scale-[0.98]"
        >
          <Plus size={18} /> Agregar Auto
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
            placeholder="Buscar por marca, modelo, placa..."
            className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm transition"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={fetchAutos}
          className="p-2.5 bg-slate-800/50 hover:bg-slate-800 rounded-xl border border-slate-700/50 text-slate-400 hover:text-white transition"
          title="Recargar lista"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 text-sm">Cargando catálogo de autos...</p>
        </div>
      ) : filteredAutos.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/20 rounded-2xl border border-dashed border-slate-800">
          <Car className="mx-auto h-12 w-12 text-slate-600 mb-3" />
          <p className="text-slate-400 font-medium">No se encontraron autos</p>
          <p className="text-slate-600 text-xs mt-1">Crea un registro de auto para empezar</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800/60 bg-slate-900/10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/60 text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-800/80">
                <th className="py-4 px-6">Placa</th>
                <th className="py-4 px-6">Vehículo</th>
                <th className="py-4 px-6">Color</th>
                <th className="py-4 px-6">Año</th>
                <th className="py-4 px-6">Precio</th>
                <th className="py-4 px-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-sm text-slate-300">
              {filteredAutos.map((auto) => (
                <tr key={auto.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="py-4 px-6 font-mono text-emerald-400 font-semibold">{auto.placa}</td>
                  <td className="py-4 px-6">
                    <div className="font-semibold text-white">{auto.marca}</div>
                    <div className="text-slate-400 text-xs">{auto.modelo}</div>
                  </td>
                  <td className="py-4 px-6 text-slate-300">{auto.color}</td>
                  <td className="py-4 px-6 text-slate-400 font-mono">{auto.anio}</td>
                  <td className="py-4 px-6 font-mono text-white font-medium">${parseFloat(auto.precio).toLocaleString('en-US', {minimumFractionDigits: 2})}</td>
                  <td className="py-4 px-6 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(auto)}
                      className="p-2 hover:bg-emerald-500/10 rounded-lg text-emerald-400 hover:text-emerald-300 transition"
                      title="Editar"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(auto.id)}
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
                {editingId ? 'Editar Auto' : 'Agregar Nuevo Auto'}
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
                    placeholder="Ej. Toyota"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-emerald-500 text-sm transition"
                    value={marca}
                    onChange={(e) => setMarca(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Modelo</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Corolla"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-emerald-500 text-sm transition"
                    value={modelo}
                    onChange={(e) => setModelo(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Año</label>
                  <input
                    type="number"
                    required
                    min="1900"
                    max={new Date().getFullYear() + 1}
                    placeholder="Ej. 2022"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-emerald-500 text-sm transition"
                    value={anio}
                    onChange={(e) => setAnio(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Color</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Rojo Metálico"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-emerald-500 text-sm transition"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Precio ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    min="0"
                    placeholder="Ej. 22500.00"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-emerald-500 text-sm transition"
                    value={precio}
                    onChange={(e) => setPrecio(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Placa</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. P123-ABC"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-emerald-500 text-sm font-mono transition"
                    value={placa}
                    onChange={(e) => setPlaca(e.target.value)}
                  />
                </div>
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
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 px-4 rounded-xl text-sm transition shadow-lg hover:shadow-emerald-500/10"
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
