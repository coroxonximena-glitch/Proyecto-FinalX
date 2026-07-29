import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Plus, Edit2, Trash2, Search, ShoppingBag, X, RefreshCw } from 'lucide-react';

export default function ProductosCRUD() {
  const { fetchWithAuth } = useAuth();
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form State
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('');
  const [cantidad, setCantidad] = useState(0);
  const [precio, setPrecio] = useState('');
  const [fechaVencimiento, setFechaVencimiento] = useState('');

  const fetchProductos = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchWithAuth('/productos');
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al obtener productos');
      setProductos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setNombre('');
    setCategoria('');
    setCantidad(0);
    setPrecio('');
    setFechaVencimiento('');
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (producto) => {
    setEditingId(producto.id);
    setNombre(producto.nombre);
    setCategoria(producto.categoria);
    setCantidad(producto.cantidad);
    setPrecio(producto.precio);
    // Format date to YYYY-MM-DD for input element
    const formattedDate = producto.fecha_vencimiento 
      ? new Date(producto.fecha_vencimiento).toISOString().split('T')[0] 
      : '';
    setFechaVencimiento(formattedDate);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      nombre,
      categoria,
      cantidad: parseInt(cantidad),
      precio: parseFloat(precio),
      fecha_vencimiento: fechaVencimiento || null
    };

    try {
      let res;
      if (editingId) {
        res = await fetchWithAuth(`/productos/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetchWithAuth('/productos', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al guardar producto');

      setShowModal(false);
      fetchProductos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto de despensa?')) return;
    try {
      const res = await fetchWithAuth(`/productos/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al eliminar producto');
      fetchProductos();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredProductos = productos.filter(prod => 
    prod.nombre.toLowerCase().includes(search.toLowerCase()) ||
    prod.categoria.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Integrantes Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <div>
          <span className="text-xs font-semibold text-pink-400 uppercase tracking-widest">Módulo Responsable</span>
          <h2 className="text-2xl font-bold text-white mt-1">Productos de Despensa</h2>
          <p className="text-slate-400 text-sm mt-1">Desarrollado por: <strong className="text-slate-300">Sofia y Cinto</strong></p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 bg-pink-600 hover:bg-pink-500 text-white font-medium py-2.5 px-5 rounded-xl transition shadow-lg hover:shadow-pink-500/10 active:scale-[0.98]"
        >
          <Plus size={18} /> Agregar Producto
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
            placeholder="Buscar por nombre o categoría..."
            className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 text-sm transition"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={fetchProductos}
          className="p-2.5 bg-slate-800/50 hover:bg-slate-800 rounded-xl border border-slate-700/50 text-slate-400 hover:text-white transition"
          title="Recargar lista"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 text-sm">Cargando despensa...</p>
        </div>
      ) : filteredProductos.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/20 rounded-2xl border border-dashed border-slate-800">
          <ShoppingBag className="mx-auto h-12 w-12 text-slate-600 mb-3" />
          <p className="text-slate-400 font-medium">No se encontraron productos</p>
          <p className="text-slate-600 text-xs mt-1">Crea un registro de producto para empezar</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800/60 bg-slate-900/10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/60 text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-800/80">
                <th className="py-4 px-6">Producto</th>
                <th className="py-4 px-6">Categoría</th>
                <th className="py-4 px-6">Cantidad</th>
                <th className="py-4 px-6">Precio Unitario</th>
                <th className="py-4 px-6">Fecha Vencimiento</th>
                <th className="py-4 px-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-sm text-slate-300">
              {filteredProductos.map((producto) => (
                <tr key={producto.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="py-4 px-6 font-semibold text-white">{producto.nombre}</td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-pink-400/10 text-pink-400 border border-pink-400/20">
                      {producto.categoria}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`font-mono font-medium ${producto.cantidad < 10 ? 'text-amber-500 font-bold' : 'text-slate-300'}`}>
                      {producto.cantidad} uds
                    </span>
                  </td>
                  <td className="py-4 px-6 font-mono text-emerald-400 font-medium">${parseFloat(producto.precio).toFixed(2)}</td>
                  <td className="py-4 px-6 text-slate-400">
                    {producto.fecha_vencimiento 
                      ? new Date(producto.fecha_vencimiento).toLocaleDateString()
                      : 'Sin vencimiento'}
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(producto)}
                      className="p-2 hover:bg-pink-500/10 rounded-lg text-pink-400 hover:text-pink-300 transition"
                      title="Editar"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(producto.id)}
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
                {editingId ? 'Editar Producto' : 'Agregar Nuevo Producto'}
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
              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Nombre del Producto</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Arroz Integral 1kg"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-pink-500 text-sm transition"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Categoría</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Granos, Lácteos, Enlatados..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-pink-500 text-sm transition"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Cantidad</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Ej. 10"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-pink-500 text-sm transition"
                    value={cantidad}
                    onChange={(e) => setCantidad(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-medium mb-1.5">Precio Unitario ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    min="0"
                    placeholder="Ej. 2.50"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-pink-500 text-sm transition"
                    value={precio}
                    onChange={(e) => setPrecio(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Fecha de Vencimiento (Opcional)</label>
                <input
                  type="date"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-pink-500 text-sm transition"
                  value={fechaVencimiento}
                  onChange={(e) => setFechaVencimiento(e.target.value)}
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
                  className="bg-pink-600 hover:bg-pink-500 text-white font-medium py-2 px-4 rounded-xl text-sm transition shadow-lg hover:shadow-pink-500/10"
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
