import db from './config/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function migrate() {
  console.log('--- Starting Database Migration ---');
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    console.log(`Reading schema definitions from: ${schemaPath}`);
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    // Split queries by semicolon and filter empty statements
    const queries = schemaSql
      .split(';')
      .map(q => q.trim())
      .filter(q => q.length > 0);

    console.log(`Found ${queries.length} queries to execute.`);

    for (let i = 0; i < queries.length; i++) {
      const query = queries[i];
      // Get the first line/keyword of the query for cleaner logs
      const firstLine = query.split('\n')[0].trim();
      console.log(`[Query ${i + 1}/${queries.length}] Executing: "${firstLine}..."`);
      await db.query(query);
    }

    console.log('✓ All database tables created and validated successfully!');
  } catch (err) {
    console.error('❌ Database migration failed:', err.message);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

migrate();
