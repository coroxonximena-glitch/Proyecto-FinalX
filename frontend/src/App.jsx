import { useState } from 'react';

function App() {
  const [isLogged, setIsLogged] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);

  const [computadoras, setComputadoras] = useState([]);
  const [form, setForm] = useState({ marca: '', modelo: '', procesador: '', ram: '', precio: '' });

  // --- FUNCIONES DE LOGIN ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setCargando(true);
    try {
      const res = await fetch('https://proyecto-finalx-production.up.railway.app/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (data.success) {
        setIsLogged(true);
        cargarComputadoras();
      } else {
        alert('Usuario o contraseña incorrectos');
      }
    } catch (error) {
      console.error("Error al conectar con el servidor:", error);
      alert('El servidor está despertando o hay un problema de conexión. Inténtalo de nuevo en unos segundos.');
    } finally {
      setCargando(false);
    }
  };

  // --- FUNCIONES DEL CRUD ---
  const cargarComputadoras = async () => {
    try {
      const res = await fetch('https://proyecto-finalx-production.up.railway.app/computadoras');
      const data = await res.json();
      setComputadoras(data);
    } catch (error) {
      console.error("Error al cargar computadoras:", error);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const guardarComputadora = async (e) => {
    e.preventDefault();
    try {
      await fetch('https://proyecto-finalx-production.up.railway.app/computadoras', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      setForm({ marca: '', modelo: '', procesador: '', ram: '', precio: '' });
      cargarComputadoras();
    } catch (error) {
      console.error("Error al guardar:", error);
    }
  };

  const eliminarComputadora = async (id) => {
    try {
      await fetch(`https://proyecto-finalx-production.up.railway.app/computadoras/${id}`, { method: 'DELETE' });
      cargarComputadoras();
    } catch (error) {
      console.error("Error al eliminar:", error);
    }
  };

  // --- VISTAS ---

  // 1. Pantalla de Login
  if (!isLogged) {
    return (
      <div style={{ textAlign: 'center', marginTop: '100px', fontFamily: 'sans-serif' }}>
        <h2>Iniciar Sesión</h2>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Usuario"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />
          <br /><br />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <br /><br />
          <button type="submit" disabled={cargando}>
            {cargando ? 'Conectando (despertando servidor)...' : 'Entrar'}
          </button>
        </form>
      </div>
    );
  }

  // 2. Pantalla del CRUD (si ya inició sesión)
  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h2>CRUD de Computadoras</h2>

      {/* Formulario */}
      <form onSubmit={guardarComputadora} style={{ marginBottom: '20px' }}>
        <input name="marca" value={form.marca} onChange={handleChange} placeholder="Marca" required />
        <input name="modelo" value={form.modelo} onChange={handleChange} placeholder="Modelo" required />
        <input name="procesador" value={form.procesador} onChange={handleChange} placeholder="Procesador" required />
        <input name="ram" value={form.ram} onChange={handleChange} placeholder="RAM" required />
        <input name="precio" type="number" value={form.precio} onChange={handleChange} placeholder="Precio" required />
        <button type="submit">Guardar Computadora</button>
      </form>

      {/* Tabla Clásica */}
      <table border="1" cellPadding="8" style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Marca</th>
            <th>Modelo</th>
            <th>Procesador</th>
            <th>RAM</th>
            <th>Precio</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          {computadoras.map(pc => (
            <tr key={pc.id}>
              <td>{pc.marca}</td>
              <td>{pc.modelo}</td>
              <td>{pc.procesador}</td>
              <td>{pc.ram}</td>
              <td>Q{pc.precio}</td>
              <td>
                <button onClick={() => eliminarComputadora(pc.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;