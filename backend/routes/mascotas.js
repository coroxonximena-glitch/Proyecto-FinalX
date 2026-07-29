import express from 'express';
import { query } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// Obtener todas las mascotas
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM mascotas ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener mascotas:', error);
    res.status(500).json({ message: 'Error al obtener lista de mascotas.' });
  }
});

// Obtener mascota por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('SELECT * FROM mascotas WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Mascota no encontrada.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener mascota:', error);
    res.status(500).json({ message: 'Error al obtener datos de la mascota.' });
  }
});

// Crear mascota
router.post('/', async (req, res) => {
  const { nombre, especie, raza, edad, nombre_duenio } = req.body;

  if (!nombre || !especie || !nombre_duenio) {
    return res.status(400).json({ message: 'Nombre, especie y nombre del dueño son obligatorios.' });
  }

  try {
    const result = await query(
      'INSERT INTO mascotas (nombre, especie, raza, edad, nombre_duenio) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [nombre, especie, raza || null, edad || null, nombre_duenio]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear mascota:', error);
    res.status(500).json({ message: 'Error al registrar la mascota.' });
  }
});

// Actualizar mascota
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, especie, raza, edad, nombre_duenio } = req.body;

  if (!nombre || !especie || !nombre_duenio) {
    return res.status(400).json({ message: 'Nombre, especie y nombre del dueño son obligatorios.' });
  }

  try {
    const result = await query(
      'UPDATE mascotas SET nombre = $1, especie = $2, raza = $3, edad = $4, nombre_duenio = $5 WHERE id = $6 RETURNING *',
      [nombre, especie, raza || null, edad || null, nombre_duenio, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Mascota no encontrada.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar mascota:', error);
    res.status(500).json({ message: 'Error al actualizar datos de la mascota.' });
  }
});

// Eliminar mascota
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('DELETE FROM mascotas WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Mascota no encontrada.' });
    }
    res.json({ message: 'Mascota eliminada exitosamente', mascota: result.rows[0] });
  } catch (error) {
    console.error('Error al eliminar mascota:', error);
    res.status(500).json({ message: 'Error al eliminar la mascota.' });
  }
});

export default router;
