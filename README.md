# Proyecto Final Integrador: Sistema Multigrupo de CRUDs

Este es el repositorio del **Proyecto Final Integrador**, un sistema web formal y estético que unifica los 6 CRUDs asignados a los distintos grupos de estudiantes. El sistema cuenta con un control de acceso centralizado (**Login**) y un panel de control interactivo (**Dashboard**) desarrollado con tecnologías modernas de desarrollo web.

## 🛠️ Tecnologías Utilizadas

- **Frontend**: [React.js](https://react.dev/) + [Vite](https://vite.dev/) + [Tailwind CSS v4](https://tailwindcss.com/) + [Lucide Icons](https://lucide.dev/)
- **Backend**: [Node.js](https://nodejs.org/) + [Express.js](https://expressjs.com/)
- **Base de Datos**: [PostgreSQL](https://www.postgresql.org/)
- **Control de Versiones**: Git & GitHub
- **Hosting / Despliegue**: [Vercel](https://vercel.com/) (Frontend) y [Railway](https://railway.app/) (Backend y Base de Datos)

---

## 👥 Distribución de Módulos (CRUDs)

El sistema incluye las siguientes secciones, organizadas según la asignación académica:

1. **Nancy y Vanesa**: CRUD de **Alumnos**
2. **Sofia y Cinto**: CRUD de **Productos de Despensa**
3. **Enzo y José**: CRUD de **Autos**
4. **Diego y Luis**: CRUD de **Mascotas**
5. **Ximena y Hector**: CRUD de **Computadoras**
6. **Adriana**: CRUD de **Usuarios del Sistema** (y gestión de cuentas)

> **Nota**: Todos los módulos están protegidos por token de autenticación (JWT). Es obligatorio iniciar sesión para acceder a cualquiera de ellos.

---

## 🚀 Instalación y Ejecución Local

### Prerrequisitos
- Tener instalado **Node.js** (v18 o superior)
- Tener instalado **PostgreSQL** y en ejecución local

### 1. Clonar el repositorio e instalar dependencias

```bash
# Entrar al backend e instalar dependencias
cd backend
npm install

# Entrar al frontend e instalar dependencias
cd ../frontend
npm install
```

### 2. Configurar la Base de Datos Local

1. Crea una base de datos en PostgreSQL llamada `proyecto_final_x`.
2. Ejecuta el script SQL `backend/schema.sql` para crear las tablas e insertar los datos de prueba iniciales.
3. Alternativamente, el backend **creará automáticamente las tablas y el usuario administrador en tu base de datos local** al arrancar por primera vez si configuras las credenciales en tu archivo `.env`.

### 3. Configurar Variables de Entorno (.env)

Crea un archivo `.env` en la carpeta `backend/` basándote en `backend/.env.example`:

```env
PORT=3001
JWT_SECRET=tu_clave_secreta_super_segura_123

# Configuración de base de datos local
DB_USER=tu_usuario_postgres
DB_HOST=localhost
DB_NAME=proyecto_final_x
DB_PASSWORD=tu_contrasena_postgres
DB_PORT=5432
```

### 4. Arrancar los Servidores

#### Backend (Puerto 3001)
```bash
cd backend
npm run dev
```

#### Frontend (Puerto 5173 por defecto)
```bash
cd frontend
npm run dev
```

Abre tu navegador en `http://localhost:5173` para probar la aplicación.

**Credenciales por defecto**:
- **Usuario**: `admin`
- **Contraseña**: `admin123`

---

## 📈 Guía de Despliegue en Producción

### 1. Base de Datos en Railway
1. Regístrate en [Railway.app](https://railway.app/).
2. Haz clic en **New Project** -> **Provision PostgreSQL**.
3. Railway creará la base de datos de manera automática. Una vez creada, ve a la pestaña **Variables** de la base de datos y copia la variable `DATABASE_URL`.

### 2. Backend en Railway
1. Conecta tu repositorio de GitHub a Railway.
2. Crea un nuevo servicio seleccionando tu repositorio y apuntando a la subcarpeta `backend`.
3. Agrega las siguientes variables de entorno en el servicio del Backend en Railway:
   - `PORT`: `8080` (o déjalo vacío para que Railway asigne uno automáticamente)
   - `JWT_SECRET`: Crea una contraseña secreta larga (ej. `mi_clave_produccion_xyz`).
   - `DATABASE_URL`: Vincula la variable del servicio de base de datos (Railway permite vincularla automáticamente).
4. El backend ejecutará automáticamente la inicialización de la base de datos en Railway al arrancar.

### 3. Frontend en Vercel
1. Regístrate en [Vercel.com](https://vercel.com/).
2. Haz clic en **Add New** -> **Project** y selecciona tu repositorio de GitHub.
3. Configura las siguientes opciones:
   - **Framework Preset**: `Vite` (se detecta automáticamente).
   - **Root Directory**: `frontend`
   - **Environment Variables**: Agrega una variable llamada `VITE_API_URL` con el valor de la URL generada por Railway para tu backend (ej. `https://tu-backend-railway.up.railway.app/api`).
4. Haz clic en **Deploy**. ¡Tu frontend ya estará en vivo!

---

## 📤 Subir el Proyecto a tu GitHub

Sigue estos pasos en tu terminal para publicar este código en tu propia cuenta de GitHub:

1. Crea un nuevo repositorio **público o privado** en tu cuenta de GitHub (no marques la opción de agregar README ni .gitignore porque ya los tenemos).
2. Abre la consola en la carpeta raíz del proyecto y ejecuta:

```bash
# Confirmar que Git esté inicializado
git status

# Agregar todos los archivos al commit
git add .

# Crear el primer commit
git commit -m "feat: setup completo del proyecto final unificado con 6 CRUDs y login"

# Enlazar con tu repositorio remoto de GitHub (reemplaza con tu URL real)
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git

# Renombrar rama a main si no lo está
git branch -M main

# Subir el código a GitHub
git push -u origin main
```
