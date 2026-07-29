import express from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// Obtener todos los usuarios (excluyendo contraseñas)
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT id, username, nombre, rol FROM usuarios ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ message: 'Error al obtener lista de usuarios.' });
  }
});

// Obtener usuario por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await query('SELECT id, username, nombre, rol FROM usuarios WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({ message: 'Error al obtener datos del usuario.' });
  }
});

// Crear usuario
router.post('/', async (req, res) => {
  const { username, password, nombre, rol } = req.body;

  if (!username || !password || !nombre) {
    return res.status(400).json({ message: 'Usuario, contraseña y nombre son obligatorios.' });
  }

  try {
    // Validar nombre de usuario único
    const duplicate = await query('SELECT * FROM usuarios WHERE username = $1', [username]);
    if (duplicate.rows.length > 0) {
      return res.status(400).json({ message: 'El nombre de usuario ya está registrado.' });
    }

    // Hashear contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const result = await query(
      'INSERT INTO usuarios (username, password, nombre, rol) VALUES ($1, $2, $3, $4) RETURNING id, username, nombre, rol',
      [username, hashedPassword, nombre, rol || 'Usuario']
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({ message: 'Error al registrar el usuario.' });
  }
});

// Actualizar usuario
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { username, password, nombre, rol } = req.body;

  if (!username || !nombre) {
    return res.status(400).json({ message: 'Usuario y nombre son obligatorios.' });
  }

  try {
    // Validar duplicado de nombre de usuario excluyendo al propio ID
    const duplicate = await query('SELECT * FROM usuarios WHERE username = $1 AND id <> $2', [username, id]);
    if (duplicate.rows.length > 0) {
      return res.status(400).json({ message: 'El nombre de usuario ya está en uso por otra cuenta.' });
    }

    let result;
    if (password) {
      // Si se provee contraseña, se actualiza y hashea
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      result = await query(
        'UPDATE usuarios SET username = $1, password = $2, nombre = $3, rol = $4 WHERE id = $5 RETURNING id, username, nombre, rol',
        [username, hashedPassword, nombre, rol || 'Usuario', id]
      );
    } else {
      // Si no se provee contraseña, se mantiene la existente
      result = await query(
        'UPDATE usuarios SET username = $1, nombre = $2, rol = $3 WHERE id = $4 RETURNING id, username, nombre, rol',
        [username, nombre, rol || 'Usuario', id]
      );
    }

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ message: 'Error al actualizar datos del usuario.' });
  }
});

// Eliminar usuario
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  // Evitar que un usuario se elimine a sí mismo
  if (req.user.id === parseInt(id)) {
    return res.status(400).json({ message: 'No puedes eliminar tu propio usuario con el que estás conectado.' });
  }

  try {
    const result = await query('DELETE FROM usuarios WHERE id = $1 RETURNING id, username, nombre, rol', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }
    res.json({ message: 'Usuario eliminado exitosamente', user: result.rows[0] });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({ message: 'Error al eliminar el usuario.' });
  }
});

export default router;
