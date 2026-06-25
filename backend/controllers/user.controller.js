import db from '../config/db.js';
import bcrypt from 'bcryptjs';

// Get all users (Admin only)
export const getUsers = async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, email, full_name, role, status, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving users', error: err.message });
  }
};

// Create a user (Admin only)
export const createUser = async (req, res) => {
  const { email, password, full_name, role, status } = req.body;

  if (!email || !password || !full_name) {
    return res.status(400).json({ message: 'Email, password, and name are required' });
  }

  const userRole = role || 'user';
  const userStatus = status || 'active';

  try {
    // Check if user exists
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await db.query(
      'INSERT INTO users (email, password, full_name, role, status) VALUES (?, ?, ?, ?, ?)',
      [email, hashedPassword, full_name, userRole, userStatus]
    );

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: result.insertId,
        email,
        full_name,
        role: userRole,
        status: userStatus
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Error creating user', error: err.message });
  }
};

// Update a user (Admin only)
export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { email, password, full_name, role, status } = req.body;

  if (!email || !full_name) {
    return res.status(400).json({ message: 'Email and full name are required' });
  }

  try {
    // Verify user exists
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update variables
    let query = 'UPDATE users SET email = ?, full_name = ?, role = ?, status = ?';
    let params = [email, full_name, role || 'user', status || 'active'];

    if (password && password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      query += ', password = ?';
      params.push(hashedPassword);
    }

    query += ' WHERE id = ?';
    params.push(id);

    await db.query(query, params);

    res.json({
      message: 'User updated successfully',
      user: {
        id: parseInt(id),
        email,
        full_name,
        role,
        status
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Error updating user', error: err.message });
  }
};

// Delete a user (Admin only)
export const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    // Check if user exists
    const [rows] = await db.query('SELECT id FROM users WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent self-deletion
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own administrator account' });
    }

    await db.query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting user', error: err.message });
  }
};
