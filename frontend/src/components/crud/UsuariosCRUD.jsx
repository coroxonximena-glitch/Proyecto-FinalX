import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Plus, Edit2, Trash2, Search, Shield, X, RefreshCw, Key } from 'lucide-react';

export default function UsuariosCRUD() {
  const { fetchWithAuth, user: loggedInUser } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form State
  const [username, setUsername] = useState('');
  const [nombre, setNombre] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('Usuario');

  const fetchUsuarios = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchWithAuth('/usuarios');
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al obtener usuarios');
      setUsuarios(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const handleOpenCreate = () => {
    setEditingId(null);
    setUsername('');
    setNombre('');
    setPassword('');
    setRol('Usuario');
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (usuario) => {
    setEditingId(usuario.id);
    setUsername(usuario.username);
    setNombre(usuario.nombre);
    setPassword(''); // Leave empty, only change if user types a new password
    setRol(usuario.rol || 'Usuario');
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // For editing, password is optional. For creating, it's required.
    if (!editingId && !password) {
      setError('La contraseña es obligatoria para nuevos usuarios.');
      return;
    }

    const payload = {
      username,
      nombre,
      rol,
      ...(password && { password }) // Only include password if filled
    };

    try {
      let res;
      if (editingId) {
        res = await fetchWithAuth(`/usuarios/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetchWithAuth('/usuarios', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al guardar usuario');

      setShowModal(false);
      fetchUsuarios();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (loggedInUser.id === id) {
      alert('No puedes eliminar el usuario con el que has iniciado sesión actualmente.');
      return;
    }
    if (!window.confirm('¿Estás seguro de eliminar este usuario?')) return;
    try {
      const res = await fetchWithAuth(`/usuarios/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al eliminar usuario');
      fetchUsuarios();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredUsuarios = usuarios.filter(u => 
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.nombre.toLowerCase().includes(search.toLowerCase()) ||
    u.rol.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Integrantes Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <div>
          <span className="text-xs font-semibold text-purple-400 uppercase tracking-widest">Módulo Responsable</span>
          <h2 className="text-2xl font-bold text-white mt-1">Usuarios del Sistema</h2>
          <p className="text-slate-400 text-sm mt-1">Desarrollado por: <strong className="text-slate-300">Adriana</strong></p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-medium py-2.5 px-5 rounded-xl transition shadow-lg hover:shadow-purple-500/10 active:scale-[0.98]"
        >
          <Plus size={18} /> Agregar Usuario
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
            placeholder="Buscar por usuario, nombre, rol..."
            className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-2 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm transition"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={fetchUsuarios}
          className="p-2.5 bg-slate-800/50 hover:bg-slate-800 rounded-xl border border-slate-700/50 text-slate-400 hover:text-white transition"
          title="Recargar lista"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 text-sm">Cargando base de usuarios...</p>
        </div>
      ) : filteredUsuarios.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/20 rounded-2xl border border-dashed border-slate-800">
          <Shield className="mx-auto h-12 w-12 text-slate-600 mb-3" />
          <p className="text-slate-400 font-medium">No se encontraron usuarios</p>
          <p className="text-slate-600 text-xs mt-1">Crea un nuevo usuario para empezar</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800/60 bg-slate-900/10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/60 text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-800/80">
                <th className="py-4 px-6">Usuario</th>
                <th className="py-4 px-6">Nombre Completo</th>
                <th className="py-4 px-6">Rol de Acceso</th>
                <th className="py-4 px-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 text-sm text-slate-300">
              {filteredUsuarios.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="py-4 px-6 font-mono text-purple-400 font-medium">@{u.username}</td>
                  <td className="py-4 px-6 font-semibold text-white">
                    {u.nombre}
                    {loggedInUser.id === u.id && (
                      <span className="ml-2 text-xs text-indigo-400 font-normal bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                        Tú
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      u.rol === 'Admin' 
                        ? 'bg-red-400/10 text-red-400 border border-red-400/20' 
                        : 'bg-purple-400/10 text-purple-400 border border-purple-400/20'
                    }`}>
                      {u.rol}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(u)}
                      className="p-2 hover:bg-purple-500/10 rounded-lg text-purple-400 hover:text-purple-300 transition"
                      title="Editar"
                    >
                      <Edit2 size={16} />
                    </button>
                    {loggedInUser.id !== u.id && (
                      <button
                        onClick={() => handleDelete(u.id)}
                        className="p-2 hover:bg-red-500/10 rounded-lg text-red-400 hover:text-red-300 transition"
                        title="Eliminar"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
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
                {editingId ? 'Editar Usuario' : 'Agregar Nuevo Usuario'}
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
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Nombre Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Adriana Lopez"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-purple-500 text-sm transition"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Nombre de Usuario (Login)</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. adriana_l"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-purple-500 text-sm font-mono transition"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-slate-400 text-xs font-medium">Contraseña</label>
                  {editingId && (
                    <span className="text-[10px] text-slate-500">Dejar en blanco para no cambiar</span>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                    <Key size={16} />
                  </span>
                  <input
                    type="password"
                    required={!editingId}
                    placeholder={editingId ? '••••••••' : 'Contraseña de acceso'}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-white focus:outline-none focus:border-purple-500 text-sm transition"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs font-medium mb-1.5">Rol de Acceso</label>
                <select
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-purple-500 text-sm transition"
                  value={rol}
                  onChange={(e) => setRol(e.target.value)}
                >
                  <option value="Usuario">Usuario Estándar</option>
                  <option value="Admin">Administrador</option>
                </select>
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
                  className="bg-purple-600 hover:bg-purple-500 text-white font-medium py-2 px-4 rounded-xl text-sm transition shadow-lg hover:shadow-purple-500/10"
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
