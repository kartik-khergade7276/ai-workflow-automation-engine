import React, { useEffect, useState } from 'react';

const API_BASE = '/api';

function App() {
  const [workflows, setWorkflows] = useState([]);
  const [runs, setRuns] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [trigger, setTrigger] = useState('manual');
  const [running, setRunning] = useState(false);

  async function fetchWorkflows() {
    const res = await fetch(`${API_BASE}/workflows`);
    const data = await res.json();
    setWorkflows(data);
  }

  async function fetchRuns() {
    const res = await fetch(`${API_BASE}/workflow-runs`);
    const data = await res.json();
    setRuns(data);
  }

  useEffect(() => {
    fetchWorkflows();
    fetchRuns();
  }, []);

  async function handleCreateWorkflow(e) {
    e.preventDefault();
    if (!name.trim()) return;
    const res = await fetch(`${API_BASE}/workflows`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description, trigger }),
    });
    const wf = await res.json();
    setWorkflows((prev) => [wf, ...prev]);
    setName('');
    setDescription('');
    setTrigger('manual');
  }

  async function handleRunWorkflow(id) {
    setRunning(true);
    try {
      const res = await fetch(`${API_BASE}/workflows/${id}/run`, {
        method: 'POST',
      });
      const data = await res.json();
      await fetchRuns();
      alert('Workflow run completed. Check AI explanation panel for details.');
      console.log('Run result', data);
    } catch (err) {
      console.error(err);
      alert('Failed to run workflow');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '1.5rem', maxWidth: 1100, margin: '0 auto' }}>
      <header style={{ marginBottom: '1.5rem' }}>
        <h1>AI Workflow Automation Engine</h1>
        <p>
          Model how your automations behave, then run them and let an LLM explain what&apos;s happening in plain language.
        </p>
      </header>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: '1.1fr 0.9fr',
          gap: '1.5rem',
          alignItems: 'flex-start',
        }}
      >
        <div>
          <form
            onSubmit={handleCreateWorkflow}
            style={{
              border: '1px solid #ddd',
              padding: '1rem',
              borderRadius: 8,
              marginBottom: '1.5rem',
            }}
          >
            <h2>Create Workflow Definition</h2>
            <div style={{ marginBottom: '0.75rem' }}>
              <label>
                Name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ display: 'block', width: '100%', padding: '0.5rem', marginTop: 4 }}
                  placeholder="Sync candidates from ATS to CRM"
                />
              </label>
            </div>
            <div style={{ marginBottom: '0.75rem' }}>
              <label>
                Description
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '0.5rem',
                    marginTop: 4,
                    minHeight: 80,
                  }}
                  placeholder="Describe the systems involved, business rules, and what should be automated."
                />
              </label>
            </div>
            <div style={{ marginBottom: '0.75rem' }}>
              <label>
                Trigger
                <select
                  value={trigger}
                  onChange={(e) => setTrigger(e.target.value)}
                  style={{ display: 'block', marginTop: 4, padding: '0.4rem' }}
                >
                  <option value="manual">Manual</option>
                  <option value="webhook">Webhook</option>
                  <option value="schedule">Schedule</option>
                </select>
              </label>
            </div>
            <button type="submit">Create Workflow</button>
          </form>

          <div
            style={{
              border: '1px solid #ddd',
              padding: '1rem',
              borderRadius: 8,
              maxHeight: 360,
              overflow: 'auto',
            }}
          >
            <h2 style={{ marginTop: 0 }}>Workflows</h2>
            {workflows.length === 0 && <p>No workflows yet. Create one above.</p>}
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {workflows.map((wf) => (
                <li
                  key={wf.id}
                  style={{
                    borderBottom: '1px solid #eee',
                    padding: '0.5rem 0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <strong>{wf.name}</strong>
                    {wf.description && (
                      <p style={{ margin: '0.25rem 0', fontSize: 14 }}>{wf.description}</p>
                    )}
                    <span style={{ fontSize: 12, color: '#555' }}>Trigger: {wf.trigger}</span>
                  </div>
                  <div>
                    <button onClick={() => handleRunWorkflow(wf.id)} disabled={running}>
                      {running ? 'Running…' : 'Run with AI'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          style={{
            border: '1px solid #ddd',
            padding: '1rem',
            borderRadius: 8,
            minHeight: 260,
          }}
        >
          <h2>Workflow Runs & AI Explanations</h2>
          {runs.length === 0 && <p>No runs yet. Run a workflow to see AI explanations here.</p>}
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {runs.map((run) => (
              <li
                key={run.id}
                style={{
                  borderBottom: '1px solid #eee',
                  padding: '0.5rem 0',
                }}
              >
                <strong>
                  #{run.id} • {run.workflow_name} • {run.status}
                </strong>
                {run.result && (
                  <pre
                    style={{
                      whiteSpace: 'pre-wrap',
                      background: '#fafafa',
                      padding: '0.5rem',
                      borderRadius: 6,
                      fontSize: 13,
                      marginTop: 4,
                    }}
                  >
                    {run.result}
                  </pre>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section style={{ marginTop: '1.5rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
        <h2>How this maps to n8n</h2>
        <p style={{ fontSize: 14 }}>
          In a real setup, each workflow definition here could correspond to an n8n workflow. The description and
          trigger help you design nodes that connect ATS, CRM, messaging, and analytics systems inside n8n, while
          the AI explanation helps stakeholders understand what will happen before going live.
        </p>
      </section>
    </div>
  );
}

export default App;
