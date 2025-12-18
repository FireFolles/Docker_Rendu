require('dotenv').config();

const fs = require('fs');
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 3001;

function readSecretFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8').trim();
  } catch {
    return null;
  }
}

function getPoolConfig() {
  if (process.env.DATABASE_URL) {
    return { connectionString: process.env.DATABASE_URL };
  }

  const host = process.env.DB_HOST || 'localhost';
  const user = process.env.DB_USER || 'postgres';
  const database = process.env.DB_NAME || 'evaluation';
  const port = Number(process.env.DB_PORT || 5432);

  const password =
    (process.env.DB_PASSWORD_FILE && readSecretFile(process.env.DB_PASSWORD_FILE)) ||
    process.env.DB_PASSWORD ||
    null;

  if (!password) {
    console.error('ERROR: No DB password provided (DB_PASSWORD_FILE or DB_PASSWORD), and DATABASE_URL is not set');
    process.exit(1);
  }

  return { host, user, database, port, password };
}

const pool = new Pool(getPoolConfig());

app.use(cors());
app.use(express.json());

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({ status: 'ok' });
  } catch (error) {
    res.status(500).json({ status: 'error' });
  }
});

app.get('/api/instruction', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM instructions ORDER BY id ASC LIMIT 1');
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No instruction found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
