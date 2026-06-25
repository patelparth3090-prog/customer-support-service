import db from '../config/db.js';

// Helper to generate a unique ticket ID
const generateTicketId = async () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let ticketId;
  let isUnique = false;

  while (!isUnique) {
    ticketId = '';
    for (let i = 0; i < 6; i++) {
      ticketId += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    const [rows] = await db.query('SELECT id FROM tickets WHERE id = ?', [ticketId]);
    if (rows.length === 0) {
      isUnique = true;
    }
  }
  return ticketId;
};

// Get tickets with search and filters (RBAC applied)
export const getTickets = async (req, res) => {
  const { status, priority, department_id, search } = req.query;
  const user_id = req.user.id;
  const user_role = req.user.role;

  try {
    let query = `
      SELECT t.id, t.title, t.description, t.status, t.priority, t.department_id, 
             t.created_by, t.assigned_to, t.created_at, t.updated_at,
             d.name AS department_name,
             u1.full_name AS creator_name, u1.email AS creator_email,
             u2.full_name AS assignee_name, u2.email AS assignee_email,
             (SELECT COUNT(*) FROM comments WHERE ticket_id = t.id ${user_role === 'user' ? 'AND is_internal = FALSE' : ''}) AS comment_count
      FROM tickets t
      JOIN departments d ON t.department_id = d.id
      JOIN users u1 ON t.created_by = u1.id
      LEFT JOIN users u2 ON t.assigned_to = u2.id
      WHERE 1=1
    `;
    const params = [];

    // RBAC: Users see only their own tickets. Agents and Admins see all.
    if (user_role === 'user') {
      query += ' AND t.created_by = ?';
      params.push(user_id);
    }

    // Filters
    if (status && status !== 'All Statuses' && status !== '') {
      query += ' AND t.status = ?';
      params.push(status.toLowerCase());
    }
    if (priority && priority !== 'All Priorities' && priority !== '') {
      query += ' AND t.priority = ?';
      params.push(priority.toLowerCase());
    }
    if (department_id && department_id !== 'All Departments' && department_id !== '') {
      query += ' AND t.department_id = ?';
      params.push(parseInt(department_id));
    }

    // Search (searches ID, title, description, creator, or assignee)
    if (search && search.trim() !== '') {
      query += ` AND (
        t.id LIKE ? OR 
        t.title LIKE ? OR 
        t.description LIKE ? OR 
        u1.full_name LIKE ? OR 
        u2.full_name LIKE ?
      )`;
      const searchWild = `%${search}%`;
      params.push(searchWild, searchWild, searchWild, searchWild, searchWild);
    }

    query += ' ORDER BY t.created_at DESC';

    const [tickets] = await db.query(query, params);
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving tickets', error: err.message });
  }
};

// Get single ticket details
export const getTicketById = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;
  const user_role = req.user.role;

  try {
    const [tickets] = await db.query(
      `SELECT t.id, t.title, t.description, t.status, t.priority, t.department_id, 
              t.created_by, t.assigned_to, t.created_at, t.updated_at,
              d.name AS department_name,
              u1.full_name AS creator_name, u1.email AS creator_email,
              u2.full_name AS assignee_name, u2.email AS assignee_email
       FROM tickets t
       JOIN departments d ON t.department_id = d.id
       JOIN users u1 ON t.created_by = u1.id
       LEFT JOIN users u2 ON t.assigned_to = u2.id
       WHERE t.id = ?`,
      [id]
    );

    if (tickets.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const ticket = tickets[0];

    // RBAC: standard user can only view their own ticket
    if (user_role === 'user' && ticket.created_by !== user_id) {
      return res.status(403).json({ message: 'Access denied: You can only view your own tickets' });
    }

    // Retrieve attachments
    const [attachments] = await db.query(
      'SELECT id, file_name, file_path, uploaded_by, created_at FROM attachments WHERE ticket_id = ?',
      [id]
    );

    res.json({
      ...ticket,
      attachments
    });
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving ticket', error: err.message });
  }
};

// Create a ticket
export const createTicket = async (req, res) => {
  const { title, description, priority, department_id } = req.body;
  const created_by = req.user.id;

  if (!title || !description || !department_id) {
    return res.status(400).json({ message: 'Title, description, and department are required' });
  }

  try {
    const ticketId = await generateTicketId();
    
    // Insert ticket
    await db.query(
      `INSERT INTO tickets (id, title, description, status, priority, department_id, created_by)
       VALUES (?, ?, ?, 'open', ?, ?, ?)`,
      [ticketId, title, description, priority || 'medium', parseInt(department_id), created_by]
    );

    // Handle file attachments if any
    const attachments = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const [attachRes] = await db.query(
          'INSERT INTO attachments (ticket_id, file_name, file_path, uploaded_by) VALUES (?, ?, ?, ?)',
          [ticketId, file.originalname, file.path, created_by]
        );
        attachments.push({
          id: attachRes.insertId,
          file_name: file.originalname,
          file_path: file.path,
          uploaded_by,
          created_at: new Date()
        });
      }
    }

    // Fetch the created ticket to return
    const [createdTicket] = await db.query(
      `SELECT t.id, t.title, t.description, t.status, t.priority, t.department_id, 
              t.created_by, t.assigned_to, t.created_at,
              d.name AS department_name,
              u.full_name AS creator_name
       FROM tickets t
       JOIN departments d ON t.department_id = d.id
       JOIN users u ON t.created_by = u.id
       WHERE t.id = ?`,
      [ticketId]
    );

    res.status(201).json({
      message: 'Ticket created successfully',
      ticket: {
        ...createdTicket[0],
        attachments
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Error creating ticket', error: err.message });
  }
};

// Update ticket (Admin/Agent full edit; User can edit only if open)
export const updateTicket = async (req, res) => {
  const { id } = req.params;
  const { title, description, status, priority, assigned_to } = req.body;
  const user_id = req.user.id;
  const user_role = req.user.role;

  try {
    const [rows] = await db.query('SELECT * FROM tickets WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const ticket = rows[0];

    if (user_role === 'user') {
      // Regular users can only update their own open tickets
      if (ticket.created_by !== user_id) {
        return res.status(403).json({ message: 'Access denied: You can only edit your own tickets' });
      }
      if (ticket.status !== 'open') {
        return res.status(400).json({ message: 'Cannot edit tickets that are resolved or closed' });
      }

      // Users can only change title and description
      await db.query(
        'UPDATE tickets SET title = ?, description = ? WHERE id = ?',
        [title || ticket.title, description || ticket.description, id]
      );
    } else {
      // Agents and Admins can update status, priority, and assigned_to
      const newStatus = status || ticket.status;
      const newPriority = priority || ticket.priority;
      const newAssignee = assigned_to !== undefined ? (assigned_to === '' ? null : parseInt(assigned_to)) : ticket.assigned_to;

      await db.query(
        'UPDATE tickets SET status = ?, priority = ?, assigned_to = ? WHERE id = ?',
        [newStatus, newPriority, newAssignee, id]
      );
    }

    // Fetch and return the updated ticket
    const [updated] = await db.query(
      `SELECT t.id, t.title, t.description, t.status, t.priority, t.department_id, 
              t.created_by, t.assigned_to, t.created_at, t.updated_at,
              d.name AS department_name,
              u1.full_name AS creator_name,
              u2.full_name AS assignee_name
       FROM tickets t
       JOIN departments d ON t.department_id = d.id
       JOIN users u1 ON t.created_by = u1.id
       LEFT JOIN users u2 ON t.assigned_to = u2.id
       WHERE t.id = ?`,
      [id]
    );

    res.json({
      message: 'Ticket updated successfully',
      ticket: updated[0]
    });
  } catch (err) {
    res.status(500).json({ message: 'Error updating ticket', error: err.message });
  }
};

// Delete ticket (Admin only)
export const deleteTicket = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query('SELECT id FROM tickets WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    await db.query('DELETE FROM tickets WHERE id = ?', [id]);
    res.json({ message: 'Ticket deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting ticket', error: err.message });
  }
};
