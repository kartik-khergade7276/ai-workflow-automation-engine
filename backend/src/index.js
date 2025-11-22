import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool, initDb } from './db.js';
import { generateWorkflowSummary } from './llmClient.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4001;

app.use(cors({ origin: '*' }));
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (err) {
    console.error('Healthcheck failed:', err.message);
    res.status(500).json({ status: 'error', error: err.message });
  }
});

app.get('/api/workflows', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, description, trigger, created_at FROM workflows ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching workflows:', err);
    res.status(500).json({ error: 'Failed to fetch workflows' });
  }
});

app.post('/api/workflows', async (req, res) => {
  const { name, description, trigger } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO workflows (name, description, trigger) VALUES ($1, $2, $3) RETURNING *',
      [name, description || '', trigger || 'manual']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating workflow:', err);
    res.status(500).json({ error: 'Failed to create workflow' });
  }
});

app.post('/api/workflows/:id/run', async (req, res) => {
  const { id } = req.params;
  try {
    const wfResult = await pool.query(
      'SELECT id, name, description, trigger FROM workflows WHERE id = $1',
      [id]
    );
    if (wfResult.rowCount === 0) {
      return res.status(404).json({ error: 'Workflow not found' });
    }
    const workflow = wfResult.rows[0];

    const runResult = await pool.query(
      'INSERT INTO workflow_runs (workflow_id, status) VALUES ($1, $2) RETURNING *',
      [workflow.id, 'running']
    );
    const run = runResult.rows[0];

    const summary = await generateWorkflowSummary(workflow);

    await pool.query(
      'UPDATE workflow_runs SET status = $1, result = $2 WHERE id = $3',
      ['completed', summary, run.id]
    );

    res.json({ runId: run.id, summary });
  } catch (err) {
    console.error('Error running workflow:', err);
    res.status(500).json({ error: 'Failed to run workflow' });
  }
});

app.get('/api/workflow-runs', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.id, r.workflow_id, w.name as workflow_name, r.status, r.result, r.created_at
       FROM workflow_runs r
       JOIN workflows w ON w.id = r.workflow_id
       ORDER BY r.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching workflow runs:', err);
    res.status(500).json({ error: 'Failed to fetch workflow runs' });
  }
});

async function start() {
  await initDb();
  app.listen(PORT, () => {
    console.log(`Backend listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start backend:', err);
  process.exit(1);
});
