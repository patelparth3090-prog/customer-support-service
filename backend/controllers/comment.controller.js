import db from '../config/db.js';

// Add a comment to a ticket
export const addComment = async (req, res) => {
  const { ticket_id, comment_text, is_internal } = req.body;
  const user_id = req.user.id;
  const user_role = req.user.role;

  if (!ticket_id || !comment_text || comment_text.trim() === '') {
    return res.status(400).json({ message: 'Ticket ID and comment text are required' });
  }

  // Force is_internal to false if the user is a standard customer
  const flagInternal = (user_role === 'admin' || user_role === 'agent') ? (is_internal === true || is_internal === 'true') : false;

  try {
    // Check if ticket exists and if the user has access to it
    const [tickets] = await db.query('SELECT created_by FROM tickets WHERE id = ?', [ticket_id]);
    if (tickets.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Standard user can only comment on their own tickets
    if (user_role === 'user' && tickets[0].created_by !== user_id) {
      return res.status(403).json({ message: 'Access denied: You can only comment on your own tickets' });
    }

    const [result] = await db.query(
      'INSERT INTO comments (ticket_id, user_id, comment_text, is_internal) VALUES (?, ?, ?, ?)',
      [ticket_id, user_id, comment_text, flagInternal]
    );

    // Fetch the inserted comment with user details
    const [newComment] = await db.query(
      `SELECT c.id, c.ticket_id, c.comment_text, c.is_internal, c.created_at,
              u.full_name, u.email, u.role
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      message: 'Comment added successfully',
      comment: newComment[0]
    });
  } catch (err) {
    res.status(500).json({ message: 'Error adding comment', error: err.message });
  }
};

// Retrieve comments for a ticket (RBAC filtering for internal comments)
export const getTicketComments = async (req, res) => {
  const { ticketId } = req.params;
  const user_id = req.user.id;
  const user_role = req.user.role;

  try {
    // Check ticket exists
    const [tickets] = await db.query('SELECT created_by FROM tickets WHERE id = ?', [ticketId]);
    if (tickets.length === 0) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Standard user access check
    if (user_role === 'user' && tickets[0].created_by !== user_id) {
      return res.status(403).json({ message: 'Access denied: Cannot view comments for other users tickets' });
    }

    let query = `
      SELECT c.id, c.ticket_id, c.comment_text, c.is_internal, c.created_at,
             u.full_name, u.email, u.role
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.ticket_id = ?
    `;
    const params = [ticketId];

    // Filter out internal comments for standard users
    if (user_role === 'user') {
      query += ' AND c.is_internal = FALSE';
    }

    query += ' ORDER BY c.created_at ASC';

    const [comments] = await db.query(query, params);
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving comments', error: err.message });
  }
};
