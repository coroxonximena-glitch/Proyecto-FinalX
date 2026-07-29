// --- FUNCIÓN DE LOGIN CORREGIDA ---
const handleLogin = async (e) => {
  e.preventDefault();
  setCargando(true);
  try {
    // Agregamos /api antes de /login (ajústalo si en tu server.js usas otro prefijo como /api/auth)
    const res = await fetch('https://proyecto-finalx-production.up.railway.app/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Error al iniciar sesión');
    }

    // Si el login es exitoso
    localStorage.setItem('token', data.token);
    setIsLogged(true);
    setCargando(false);
  } catch (error) {
    alert(error.message);
    setCargando(false);
  }
};