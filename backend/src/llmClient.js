import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const apiKey = process.env.OPENAI_API_KEY || '';

let client = null;
if (apiKey) {
  client = new OpenAI({ apiKey });
}

export async function generateWorkflowSummary(workflow) {
  if (!client) {
    return `AI explanation disabled (no OPENAI_API_KEY set). This is a simulated run for workflow "${workflow.name}".`;
  }

  const prompt = `
  You are an assistant helping engineers reason about workflow automations.

  Workflow:
  Name: ${workflow.name}
  Description: ${workflow.description || 'No description provided'}
  Trigger: ${workflow.trigger}

  Explain in 3–5 bullet points:
  - What this workflow likely does
  - How it could integrate with systems like n8n, CRMs, ATS, and messaging tools
  - 2 concrete extensions that would make it more powerful for real users.
  `;

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: 'You are a practical, concise automation architect.' },
      { role: 'user', content: prompt },
    ],
  });

  return response.choices[0].message.content;
}
