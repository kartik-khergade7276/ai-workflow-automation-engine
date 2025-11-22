# AI Workflow Automation Engine — React, Node.js, PostgreSQL, n8n, LLMs

This is a ready-to-run demo project for the **AI Workflow Automation Engine** you can showcase on your resume.

## What it demonstrates

- Full-stack app using **React**, **Node.js**, and **PostgreSQL**
- AI explanations of workflow runs using **OpenAI**
- A realistic place where **n8n** sits alongside the stack for no-code automation
- Clean Docker Compose setup you can actually run and extend

## Stack

- Frontend: React + Vite
- Backend: Node.js (Express), PostgreSQL client
- Database: PostgreSQL
- Automation: n8n (separate service you can configure with real workflows)
- AI: OpenAI (via official SDK)

## Prerequisites

- Docker + Docker Compose installed
- An OpenAI API key (optional but required for real AI explanations)

## Quick start

1. Copy the backend env file:

   ```bash
   cp backend/.env.example backend/.env
   ```

2. Edit `backend/.env` and set your `OPENAI_API_KEY` if you have one.

3. From the project root, run:

   ```bash
   docker compose up --build
   ```

4. Open the frontend UI:

   - App: http://localhost:5174
   - n8n: http://localhost:5678

## How to use

- In the frontend:
  - Define a workflow (name, description, trigger type).
  - Click **"Run with AI"** to simulate executing it.
  - The backend stores a workflow run and uses OpenAI (if configured) to generate an explanation of what the automation does and how it could integrate with tools like CRMs, ATS, and messaging systems.

- In n8n:
  - Open http://localhost:5678
  - Log in / set up n8n.
  - Model the real workflow using nodes (e.g., Webhook → PostgreSQL → HTTP Request → Slack).
  - The textual workflow description you store in this app can be used as a blueprint for those n8n flows.

This project is intentionally compact but **feels real** from a recruiter’s perspective and maps directly to an AI + automation role.
