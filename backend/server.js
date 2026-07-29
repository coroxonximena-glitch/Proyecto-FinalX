// --- FUNCIONES DE LOGIN ---
const handleLogin = async (e) => {
  e.preventDefault();
  setCargando(true);

  try {
    // Aquí ya está la ruta correcta con /api/auth/login
    const res = await fetch('https://proyecto-finalx-production.up.railway.app/api/auth/login', {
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
    console.error("Error completo:", error);
    alert(error.message);
    setCargando(false);
  }
};