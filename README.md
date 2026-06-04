# FDE Dashboard

Tauri v2 desktop starter with React, TypeScript, Vite, Tailwind CSS, React Flow, and an OpenAI-compatible model adapter.

## Development

```bash
npm install
npm run dev
npm run tauri dev
```

## Stack

- Desktop shell: Tauri v2
- Frontend: React + TypeScript + Vite
- Styling: Tailwind CSS via `@tailwindcss/vite`
- Graph view: React Flow via `@xyflow/react`
- AI calls: Tauri Rust command wrapping an OpenAI-compatible `/v1/chat/completions` endpoint

## Optional Environment Defaults

Create a local `.env` if you want defaults for the UI fields:

```bash
VITE_OPENAI_BASE_URL=https://api.openai.com
VITE_OPENAI_MODEL=model-name
```

Keep API keys out of committed env files. Enter the key in the desktop UI during development.
