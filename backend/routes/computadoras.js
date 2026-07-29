import express from 'express';
import { query } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// Obtener todas las computadoras
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM computadoras ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener computadoras:', error);
    res.status(500).json({ message: 'Error al obtener lista de computadoras.' });
  }
});

// Obtener computadora por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('SELECT * FROM computadoras WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Computadora no encontrada.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener computadora:', error);
    res.status(500).json({ message: 'Error al obtener datos de la computadora.' });
  }
});

// Crear computadora
router.post('/', async (req, res) => {
  const { marca, modelo, procesador, ram, almacenamiento, precio } = req.body;

  if (!marca || !modelo || !procesador || !ram || !almacenamiento || precio === undefined) {
    return res.status(400).json({ message: 'Todos los campos (marca, modelo, procesador, ram, almacenamiento, precio) son requeridos.' });
  }

  try {
    const result = await query(
      'INSERT INTO computadoras (marca, modelo, procesador, ram, almacenamiento, precio) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [marca, modelo, procesador, ram, almacenamiento, precio]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear computadora:', error);
    res.status(500).json({ message: 'Error al registrar la computadora.' });
  }
});

// Actualizar computadora
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { marca, modelo, procesador, ram, almacenamiento, precio } = req.body;

  if (!marca || !modelo || !procesador || !ram || !almacenamiento || precio === undefined) {
    return res.status(400).json({ message: 'Todos los campos son requeridos.' });
  }

  try {
    const result = await query(
      'UPDATE computadoras SET marca = $1, modelo = $2, procesador = $3, ram = $4, almacenamiento = $5, precio = $6 WHERE id = $7 RETURNING *',
      [marca, modelo, procesador, ram, almacenamiento, precio, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Computadora no encontrada.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar computadora:', error);
    res.status(500).json({ message: 'Error al actualizar datos de la computadora.' });
  }
});

// Eliminar computadora
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('DELETE FROM computadoras WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Computadora no encontrada.' });
    }
    res.json({ message: 'Computadora eliminada exitosamente', computadora: result.rows[0] });
  } catch (error) {
    console.error('Error al eliminar computadora:', error);
    res.status(500).json({ message: 'Error al eliminar la computadora.' });
  }
});

export default router;
