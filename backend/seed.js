import db from './config/db.js';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function seed() {
  console.log('Starting database schema migration and seeding...');
  
  try {
    // 0. Run schema.sql to ensure tables exist
    console.log('Applying database schema migration...');
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    const queries = schemaSql
      .split(';')
      .map(q => q.trim())
      .filter(q => q.length > 0);

    for (const query of queries) {
      await db.query(query);
    }
    console.log('Database tables verified/created successfully.');

    // 1. Clear existing data in reverse order of foreign keys
    await db.query('DELETE FROM attachments');
    await db.query('DELETE FROM comments');
    await db.query('DELETE FROM tickets');
    await db.query('DELETE FROM users');
    await db.query('DELETE FROM departments');
    console.log('Cleared existing data.');

    // 2. Seed departments
    const departments = ['IT Support', 'Sales', 'Billing', 'HR', 'Operations'];
    const deptIdMap = {};
    for (const name of departments) {
      const [res] = await db.query('INSERT INTO departments (name) VALUES (?)', [name]);
      deptIdMap[name] = res.insertId;
    }
    console.log('Seeded departments:', deptIdMap);

    // 3. Seed users
    const salt = await bcrypt.genSalt(10);
    const defaultPassword = await bcrypt.hash('Password123', salt);

    const users = [
      { email: 'admin@company.com', full_name: 'OpsCenter Admin', role: 'admin', status: 'active' },
      { email: 'agent@company.com', full_name: 'Support Agent', role: 'agent', status: 'active' },
      { email: 'samir@company.com', full_name: 'Samir Shaikh', role: 'agent', status: 'active' },
      { email: 'rohit@company.com', full_name: 'Rohit Sohla', role: 'user', status: 'active' },
      { email: 'mohit@company.com', full_name: 'Mohit Jangid', role: 'user', status: 'active' },
      { email: 'parth@company.com', full_name: 'Parth Patel', role: 'user', status: 'active' },
    ];

    const userIdMap = {};
    for (const u of users) {
      const [res] = await db.query(
        'INSERT INTO users (email, password, full_name, role, status) VALUES (?, ?, ?, ?, ?)',
        [u.email, defaultPassword, u.full_name, u.role, u.status]
      );
      userIdMap[u.email] = res.insertId;
    }
    console.log('Seeded users.');

    // Helper to calculate relative times
    const now = new Date();
    const elevenMinsAgo = new Date(now.getTime() - 11 * 60 * 1000);
    const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);

    // 4. Seed tickets
    const tickets = [
      {
        id: 'QXTB50',
        title: 'Customer Data Export Request',
        description: 'Sales team requires an export of customer records for quarterly reporting.',
        status: 'closed',
        priority: 'low',
        department_name: 'Sales',
        created_by_email: 'rohit@company.com',
        assigned_to_email: 'samir@company.com',
        created_at: elevenMinsAgo
      },
      {
        id: 'QHQL26',
        title: 'New Employee Email Setup',
        description: 'Need company email account and access permissions for a new employee joining next week.',
        status: 'resolved',
        priority: 'medium',
        department_name: 'HR',
        created_by_email: 'samir@company.com',
        assigned_to_email: 'agent@company.com',
        created_at: tenDaysAgo
      },
      {
        id: 'DVNAQD',
        title: 'Payment Gateway Error',
        description: 'Customers receive an error message during checkout when paying with credit cards.',
        status: 'closed',
        priority: 'critical',
        department_name: 'Billing',
        created_by_email: 'mohit@company.com',
        assigned_to_email: 'samir@company.com',
        created_at: elevenMinsAgo
      },
      {
        id: 'RR8DEK',
        title: 'Login Page Not Working',
        description: 'Users are unable to log in after entering valid credentials. The page keeps loading endlessly.',
        status: 'closed',
        priority: 'high',
        department_name: 'IT Support',
        created_by_email: 'parth@company.com',
        assigned_to_email: 'samir@company.com',
        created_at: tenDaysAgo
      }
    ];

    for (const t of tickets) {
      await db.query(
        `INSERT INTO tickets (id, title, description, status, priority, department_id, created_by, assigned_to, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          t.id,
          t.title,
          t.description,
          t.status,
          t.priority,
          deptIdMap[t.department_name],
          userIdMap[t.created_by_email],
          userIdMap[t.assigned_to_email],
          t.created_at
        ]
      );
    }
    console.log('Seeded tickets.');

    // 5. Seed comments
    const comments = [
      // QXTB50: 1 comment
      {
        ticket_id: 'QXTB50',
        email: 'samir@company.com',
        text: 'I have prepared the data export and sent it over securely. Closing ticket.',
        created_at: new Date(elevenMinsAgo.getTime() + 5 * 60 * 1000)
      },
      // QHQL26: 1 comment
      {
        ticket_id: 'QHQL26',
        email: 'agent@company.com',
        text: 'Email address has been configured. The login details were shared with the manager.',
        created_at: new Date(tenDaysAgo.getTime() + 2 * 60 * 60 * 1000)
      },
      // DVNAQD: 2 comments
      {
        ticket_id: 'DVNAQD',
        email: 'mohit@company.com',
        text: 'This is blocking our checkout page. Need immediate fix.',
        created_at: new Date(elevenMinsAgo.getTime() + 1 * 60 * 1000)
      },
      {
        ticket_id: 'DVNAQD',
        email: 'samir@company.com',
        text: 'Identified a webhook signature mismatch. Reconfigured key and transaction verified.',
        created_at: new Date(elevenMinsAgo.getTime() + 6 * 60 * 1000)
      },
      // RR8DEK: 3 comments
      {
        ticket_id: 'RR8DEK',
        email: 'parth@company.com',
        text: 'Tried clearing cache, still loading forever.',
        created_at: new Date(tenDaysAgo.getTime() + 1 * 60 * 60 * 1000)
      },
      {
        ticket_id: 'RR8DEK',
        email: 'samir@company.com',
        text: 'Checking server logs, it looks like a database connection lock. Escalated to DevOps.',
        created_at: new Date(tenDaysAgo.getTime() + 3 * 60 * 60 * 1000)
      },
      {
        ticket_id: 'RR8DEK',
        email: 'agent@company.com',
        text: 'DevOps restarted the session pools. Verified the login works. Closing ticket.',
        created_at: new Date(tenDaysAgo.getTime() + 6 * 60 * 60 * 1000)
      }
    ];

    for (const c of comments) {
      await db.query(
        'INSERT INTO comments (ticket_id, user_id, comment_text, created_at) VALUES (?, ?, ?, ?)',
        [c.ticket_id, userIdMap[c.email], c.text, c.created_at]
      );
    }
    console.log('Seeded comments.');
    console.log('Seeding completed successfully!');
  } catch (err) {
    console.error('Seeding failed:', err);
  } finally {
    process.exit();
  }
}

seed();
