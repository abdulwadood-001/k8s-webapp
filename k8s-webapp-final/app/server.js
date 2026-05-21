const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// PostgreSQL connection pool
const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  user: process.env.PGUSER || 'appuser',
  password: process.env.PGPASSWORD || 'apppassword',
  database: process.env.PGDATABASE || 'appdb',
  port: 5432,
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize DB table
async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log('Database initialized.');
  } catch (err) {
    console.error('DB init error:', err.message);
  }
}

// Health check endpoint (used by K8s readinessProbe)
app.get('/healthz', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Home page
app.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM messages ORDER BY created_at DESC LIMIT 20');
    const rows = result.rows;
    const listItems = rows.map(r =>
      `<li><strong>#${r.id}</strong> — ${r.content} <em>(${new Date(r.created_at).toLocaleString()})</em></li>`
    ).join('');

    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <title>DevOps K8s WebApp</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 700px; margin: 40px auto; padding: 0 20px; background: #f4f4f4; }
          h1 { color: #333; }
          form { margin-bottom: 20px; }
          input[type=text] { padding: 8px; width: 70%; border: 1px solid #ccc; border-radius: 4px; }
          button { padding: 8px 16px; background: #007bff; color: #fff; border: none; border-radius: 4px; cursor: pointer; }
          ul { list-style: none; padding: 0; }
          li { background: #fff; margin: 8px 0; padding: 12px; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        </style>
      </head>
      <body>
        <h1>📦 DevOps K8s WebApp</h1>
        <p>A simple Node.js + PostgreSQL app deployed via Jenkins CI/CD on Kubernetes.</p>
        <form method="POST" action="/messages">
          <input type="text" name="content" placeholder="Enter a message..." required />
          <button type="submit">Add</button>
        </form>
        <h2>Messages</h2>
        <ul>${listItems || '<li>No messages yet.</li>'}</ul>
      </body>
      </html>
    `);
  } catch (err) {
    res.status(500).send(`<h2>Error: ${err.message}</h2>`);
  }
});

// Add a message
app.post('/messages', async (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) return res.redirect('/');
  try {
    await pool.query('INSERT INTO messages (content) VALUES ($1)', [content.trim()]);
    res.redirect('/');
  } catch (err) {
    res.status(500).send(`<h2>Error: ${err.message}</h2>`);
  }
});

// Start server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await initDB();
});
