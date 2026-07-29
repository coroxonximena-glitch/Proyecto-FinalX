import express from 'express';
import { query } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// Obtener todos los autos
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM autos ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener autos:', error);
    res.status(500).json({ message: 'Error al obtener lista de autos.' });
  }
});

// Obtener auto por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('SELECT * FROM autos WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Auto no encontrado.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener auto:', error);
    res.status(500).json({ message: 'Error al obtener el auto.' });
  }
});

// Crear auto
router.post('/', async (req, res) => {
  const { marca, modelo, anio, color, precio, placa } = req.body;

  if (!marca || !modelo || !anio || !color || precio === undefined || !placa) {
    return res.status(400).json({ message: 'Todos los campos (marca, modelo, año, color, precio, placa) son obligatorios.' });
  }

  try {
    // Validar placa única
    const duplicate = await query('SELECT * FROM autos WHERE placa = $1', [placa]);
    if (duplicate.rows.length > 0) {
      return res.status(400).json({ message: 'La placa ya está registrada en el sistema.' });
    }

    const result = await query(
      'INSERT INTO autos (marca, modelo, anio, color, precio, placa) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [marca, modelo, anio, color, precio, placa]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear auto:', error);
    res.status(500).json({ message: 'Error al registrar el auto.' });
  }
});

// Actualizar auto
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { marca, modelo, anio, color, precio, placa } = req.body;

  if (!marca || !modelo || !anio || !color || precio === undefined || !placa) {
    return res.status(400).json({ message: 'Todos los campos son obligatorios.' });
  }

  try {
    // Validar placa única excluyendo al propio ID
    const duplicate = await query('SELECT * FROM autos WHERE placa = $1 AND id <> $2', [placa, id]);
    if (duplicate.rows.length > 0) {
      return res.status(400).json({ message: 'La placa ya está en uso por otro auto.' });
    }

    const result = await query(
      'UPDATE autos SET marca = $1, modelo = $2, anio = $3, color = $4, precio = $5, placa = $6 WHERE id = $7 RETURNING *',
      [marca, modelo, anio, color, precio, placa, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Auto no encontrado.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar auto:', error);
    res.status(500).json({ message: 'Error al actualizar el auto.' });
  }
});

// Eliminar auto
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('DELETE FROM autos WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Auto no encontrado.' });
    }
    res.json({ message: 'Auto eliminado exitosamente', auto: result.rows[0] });
  } catch (error) {
    console.error('Error al eliminar auto:', error);
    res.status(500).json({ message: 'Error al eliminar el auto.' });
  }
});

export default router;
