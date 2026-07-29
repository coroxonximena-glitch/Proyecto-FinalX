import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import pool from './db.js';
import authRoutes from './routes/auth.js';
import alumnosRoutes from './routes/alumnos.js';
import productosRoutes from './routes/productos.js';
import autosRoutes from './routes/autos.js';
import mascotasRoutes from './routes/mascotas.js';
import computadorasRoutes from './routes/computadoras.js';
import usuariosRoutes from './routes/usuarios.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
app.use(cors());


// Middlewares
app.use(cors());
app.use(express.json());

// Database Initialization helper
async function initializeDatabase() {
  try {
    console.log('Connecting to database and verifying schema...');
    const sqlPath = path.join(__dirname, 'schema.sql');
    if (fs.existsSync(sqlPath)) {
      const sql = fs.readFileSync(sqlPath, 'utf8');

      // Split the script into separate statements to run them or execute them together.
      // pool.query can execute multiple queries if separated by semicolons in PostgreSQL.
      await pool.query(sql);
      console.log('Database initialized successfully: tables and initial data checked.');
    } else {
      console.warn('schema.sql file not found. Skipping auto-schema verification.');
    }
  } catch (error) {
    console.error('Warning: Database connection/initialization failed.', error.message);
    console.log('Please ensure PostgreSQL is running and environment variables are correct.');
  }
}

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/alumnos', alumnosRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/autos', autosRoutes);
app.use('/api/mascotas', mascotasRoutes);
app.use('/api/computadoras', computadorasRoutes);
app.use('/api/usuarios', usuariosRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date(),
    uptime: process.uptime()
  });
});

// Root API welcome
app.get('/', (req, res) => {
  res.send('API del Proyecto Final X (Express + PostgreSQL) está activa.');
});

// Start Server
app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  await initializeDatabase();
});
