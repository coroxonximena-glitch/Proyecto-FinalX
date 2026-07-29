import express from 'express';
import { query } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Aplicar middleware de autenticación a todas las rutas de alumnos
router.use(authenticateToken);

// Obtener todos los alumnos
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM alumnos ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener alumnos:', error);
    res.status(500).json({ message: 'Error en el servidor al obtener alumnos.' });
  }
});

// Obtener un alumno por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('SELECT * FROM alumnos WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Alumno no encontrado.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener alumno:', error);
    res.status(500).json({ message: 'Error en el servidor al obtener alumno.' });
  }
});

// Crear un alumno
router.post('/', async (req, res) => {
  const { nombre, apellido, email, telefono, codigo_estudiante } = req.body;

  if (!nombre || !apellido || !email || !codigo_estudiante) {
    return res.status(400).json({ message: 'Nombre, apellido, email y código de estudiante son requeridos.' });
  }

  try {
    // Validar duplicado de código o email
    const duplicate = await query(
      'SELECT * FROM alumnos WHERE email = $1 OR codigo_estudiante = $2',
      [email, codigo_estudiante]
    );
    if (duplicate.rows.length > 0) {
      return res.status(400).json({ message: 'El email o código de estudiante ya está registrado.' });
    }

    const result = await query(
      'INSERT INTO alumnos (nombre, apellido, email, telefono, codigo_estudiante) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [nombre, apellido, email, telefono, codigo_estudiante]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear alumno:', error);
    res.status(500).json({ message: 'Error en el servidor al crear alumno.' });
  }
});

// Actualizar un alumno
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, email, telefono, codigo_estudiante } = req.body;

  if (!nombre || !apellido || !email || !codigo_estudiante) {
    return res.status(400).json({ message: 'Nombre, apellido, email y código de estudiante son requeridos.' });
  }

  try {
    // Validar duplicado de código o email excluyendo al propio ID
    const duplicate = await query(
      'SELECT * FROM alumnos WHERE (email = $1 OR codigo_estudiante = $2) AND id <> $3',
      [email, codigo_estudiante, id]
    );
    if (duplicate.rows.length > 0) {
      return res.status(400).json({ message: 'El email o código de estudiante ya está en uso por otro alumno.' });
    }

    const result = await query(
      'UPDATE alumnos SET nombre = $1, apellido = $2, email = $3, telefono = $4, codigo_estudiante = $5 WHERE id = $6 RETURNING *',
      [nombre, apellido, email, telefono, codigo_estudiante, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Alumno no encontrado.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar alumno:', error);
    res.status(500).json({ message: 'Error en el servidor al actualizar alumno.' });
  }
});

// Eliminar un alumno
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('DELETE FROM alumnos WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Alumno no encontrado.' });
    }
    res.json({ message: 'Alumno eliminado exitosamente', alumno: result.rows[0] });
  } catch (error) {
    console.error('Error al eliminar alumno:', error);
    res.status(500).json({ message: 'Error en el servidor al eliminar alumno.' });
  }
});

export default router;
