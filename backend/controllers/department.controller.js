import db from '../config/db.js';

export const getDepartments = async (req, res) => {
  try {
    const [departments] = await db.query('SELECT * FROM departments ORDER BY name ASC');
    res.json(departments);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving departments', error: err.message });
  }
};
