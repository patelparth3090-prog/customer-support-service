import db from './config/db.js';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const initializeDatabase = async () => {
  console.log('--- Database Initialization Started ---');
  
  try {
    // 1. Run Schema Migrations (Create Tables if not exist)
    console.log('Verifying database tables...');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    const queries = schemaSql
      .split(';')
      .map(q => q.trim())
      .filter(q => q.length > 0);

    for (const query of queries) {
      await db.query(query);
    }
    console.log('✓ Database tables verified.');

    // 2. Check if Seeding is Required (check if departments or users are empty)
    const [userRows] = await db.query('SELECT COUNT(*) as count FROM users');
    const userCount = userRows[0].count;

    if (userCount > 0) {
      console.log('Database already has data. Skipping demo data seeding.');
      console.log('--- Database Initialization Completed ---');
      return;
    }

    console.log('Database is empty. Seeding 5 Departments, 1 Admin, 3 Agents, and 10 Support Tickets...');

    // A. Seed 5 Departments
    const departments = ['IT Support', 'Sales', 'Billing', 'HR', 'Operations'];
    const deptIdMap = {};
    for (const name of departments) {
      const [res] = await db.query('INSERT INTO departments (name) VALUES (?)', [name]);
      deptIdMap[name] = res.insertId;
    }
    console.log('✓ Seeded 5 departments:', departments);

    // B. Seed Users (1 Admin, 3 Agents, 4 Customers)
    const salt = await bcrypt.genSalt(10);
    const defaultPassword = await bcrypt.hash('Password123', salt);

    const users = [
      // 1 Admin
      { email: 'admin@company.com', full_name: 'OpsCenter Admin', role: 'admin', status: 'active' },
      
      // 3 Agents
      { email: 'agent@company.com', full_name: 'Support Agent', role: 'agent', status: 'active' },
      { email: 'samir@company.com', full_name: 'Samir Shaikh', role: 'agent', status: 'active' },
      { email: 'priya@company.com', full_name: 'Priya Sharma', role: 'agent', status: 'active' },
      
      // Customers (Users)
      { email: 'rohit@company.com', full_name: 'Rohit Sohla', role: 'user', status: 'active' },
      { email: 'mohit@company.com', full_name: 'Mohit Jangid', role: 'user', status: 'active' },
      { email: 'parth@company.com', full_name: 'Parth Patel', role: 'user', status: 'active' },
      { email: 'sneha@company.com', full_name: 'Sneha Reddy', role: 'user', status: 'active' }
    ];

    const userIdMap = {};
    for (const u of users) {
      const [res] = await db.query(
        'INSERT INTO users (email, password, full_name, role, status) VALUES (?, ?, ?, ?, ?)',
        [u.email, defaultPassword, u.full_name, u.role, u.status]
      );
      userIdMap[u.email] = res.insertId;
    }
    console.log('✓ Seeded 1 Admin, 3 Agents, and customers.');

    // C. Seed 10 Support Tickets
    const now = new Date();
    const minsAgo = (m) => new Date(now.getTime() - m * 60 * 1000);
    const hoursAgo = (h) => new Date(now.getTime() - h * 60 * 60 * 1000);
    const daysAgo = (d) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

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
        created_at: minsAgo(11)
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
        created_at: daysAgo(10)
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
        created_at: minsAgo(11)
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
        created_at: daysAgo(10)
      },
      {
        id: 'AB12CD',
        title: 'Production Server Outage',
        description: 'Multiple users are reporting 502 Bad Gateway errors on our public website endpoint.',
        status: 'open',
        priority: 'critical',
        department_name: 'IT Support',
        created_by_email: 'parth@company.com',
        assigned_to_email: 'agent@company.com',
        created_at: hoursAgo(2)
      },
      {
        id: 'EF34GH',
        title: 'Monthly Subscription Invoice Request',
        description: 'Please send us a PDF copy of our billing invoice for the month of May.',
        status: 'open',
        priority: 'low',
        department_name: 'Billing',
        created_by_email: 'sneha@company.com',
        assigned_to_email: 'priya@company.com',
        created_at: daysAgo(1)
      },
      {
        id: 'IJ56KL',
        title: 'Partner Contract Review',
        description: 'Operations team requests a legal and operational review of the draft vendor contract.',
        status: 'open',
        priority: 'medium',
        department_name: 'Operations',
        created_by_email: 'rohit@company.com',
        assigned_to_email: 'agent@company.com',
        created_at: daysAgo(3)
      },
      {
        id: 'MN78OP',
        title: 'Office VPN Connection Failing',
        description: 'Remote staff are getting timeout errors when trying to connect to the internal company intranet VPN.',
        status: 'resolved',
        priority: 'high',
        department_name: 'IT Support',
        created_by_email: 'mohit@company.com',
        assigned_to_email: 'priya@company.com',
        created_at: daysAgo(5)
      },
      {
        id: 'QR90ST',
        title: 'Onboarding Dashboard Access Link',
        description: 'New employee requires access link and instructions for the HR onboarding and benefits module.',
        status: 'open',
        priority: 'low',
        department_name: 'HR',
        created_by_email: 'sneha@company.com',
        assigned_to_email: 'agent@company.com',
        created_at: hoursAgo(4)
      },
      {
        id: 'UV12WX',
        title: 'Refund Processing Delay Inquiry',
        description: 'Customer claims they have not received their checkout refund which was initiated 7 business days ago.',
        status: 'closed',
        priority: 'medium',
        department_name: 'Sales',
        created_by_email: 'rohit@company.com',
        assigned_to_email: 'priya@company.com',
        created_at: daysAgo(6)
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
    console.log('✓ Seeded 10 support tickets.');

    // D. Seed comments
    const comments = [
      {
        ticket_id: 'QXTB50',
        email: 'samir@company.com',
        text: 'I have prepared the data export and sent it over securely. Closing ticket.',
        created_at: minsAgo(6)
      },
      {
        ticket_id: 'QHQL26',
        email: 'agent@company.com',
        text: 'Email address has been configured. The login details were shared with the manager.',
        created_at: daysAgo(9)
      },
      {
        ticket_id: 'DVNAQD',
        email: 'mohit@company.com',
        text: 'This is blocking our checkout page. Need immediate fix.',
        created_at: minsAgo(10)
      },
      {
        ticket_id: 'DVNAQD',
        email: 'samir@company.com',
        text: 'Identified a webhook signature mismatch. Reconfigured key and transaction verified.',
        created_at: minsAgo(5)
      },
      {
        ticket_id: 'RR8DEK',
        email: 'parth@company.com',
        text: 'Tried clearing cache, still loading forever.',
        created_at: daysAgo(9)
      },
      {
        ticket_id: 'RR8DEK',
        email: 'samir@company.com',
        text: 'Checking server logs, it looks like a database connection lock. Escalated to DevOps.',
        created_at: daysAgo(8)
      },
      {
        ticket_id: 'RR8DEK',
        email: 'agent@company.com',
        text: 'DevOps restarted the session pools. Verified the login works. Closing ticket.',
        created_at: daysAgo(7)
      },
      {
        ticket_id: 'AB12CD',
        email: 'agent@company.com',
        text: 'Checking the server monitoring graphs. Traffic spikes detected. Allocating more resources.',
        created_at: hoursAgo(1)
      }
    ];

    for (const c of comments) {
      await db.query(
        'INSERT INTO comments (ticket_id, user_id, comment_text, created_at) VALUES (?, ?, ?, ?)',
        [c.ticket_id, userIdMap[c.email], c.text, c.created_at]
      );
    }
    console.log('✓ Seeded initial comments.');
    console.log('--- Database Seeding Completed Successfully ---');
  } catch (err) {
    console.error('❌ Database initialization error:', err.message);
  }
};
