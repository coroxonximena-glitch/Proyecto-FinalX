import express from 'express';
import { query } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// Obtener todos los productos
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM productos ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ message: 'Error al obtener productos de despensa.' });
  }
});

// Obtener un producto por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('SELECT * FROM productos WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({ message: 'Error al obtener el producto.' });
  }
});

// Crear producto
router.post('/', async (req, res) => {
  const { nombre, categoria, cantidad, precio, fecha_vencimiento } = req.body;

  if (!nombre || !categoria || cantidad === undefined || precio === undefined) {
    return res.status(400).json({ message: 'Nombre, categoría, cantidad y precio son obligatorios.' });
  }

  try {
    const result = await query(
      'INSERT INTO productos (nombre, categoria, cantidad, precio, fecha_vencimiento) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [nombre, categoria, cantidad, precio, fecha_vencimiento || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({ message: 'Error al registrar el producto.' });
  }
});

// Actualizar producto
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, categoria, cantidad, precio, fecha_vencimiento } = req.body;

  if (!nombre || !categoria || cantidad === undefined || precio === undefined) {
    return res.status(400).json({ message: 'Nombre, categoría, cantidad y precio son obligatorios.' });
  }

  try {
    const result = await query(
      'UPDATE productos SET nombre = $1, categoria = $2, cantidad = $3, precio = $4, fecha_vencimiento = $5 WHERE id = $6 RETURNING *',
      [nombre, categoria, cantidad, precio, fecha_vencimiento || null, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(500).json({ message: 'Error al actualizar el producto.' });
  }
});

// Eliminar producto
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('DELETE FROM productos WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }
    res.json({ message: 'Producto eliminado exitosamente', producto: result.rows[0] });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({ message: 'Error al eliminar el producto.' });
  }
});

export default router;
