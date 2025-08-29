
# AI Agent Builder — POC (Next.js + React Flow)

A tiny proof-of-concept where non-coders can drag nodes, connect them, and run an AI agent flow.

## ✨ Features
- Drag-and-drop canvas with **Input → Agent → Output** nodes
- Connect nodes with edges
- Click **Run Flow** to send Input → Agent (OpenAI or mock) → Output
- Works locally; deploy on Vercel
- If `OPENAI_API_KEY` is not set, falls back to a mock response

## 🚀 Quick Start
```bash
# 1) Install
npm install

# 2) (Optional) set your OpenAI API key
echo "OPENAI_API_KEY=sk-..." > .env.local

# 3) Dev
npm run dev
# open http://localhost:3000
```

## 🧩 How it Works
- `app/page.js` renders the canvas (React Flow) + sidebar
- Nodes live in `components/nodes/*`
- API route `app/api/execute/route.js` executes the simple graph:
  - Validates edges: Input → Agent → Output
  - Calls OpenAI (if API key present) otherwise returns a deterministic mock

## 🧪 POC Scope
- Minimal palette (+Input, +Agent, +Output)
- Simple system prompt editing on Agent node
- Single linear path execution

## 🛣️ MVP Next Steps
- File/Docs input node (RAG)
- Tool node (HTTP fetch)
- Templates (FAQ bot, lead-qualifier)
- Auth + save/load (Supabase)
- Share link / embed widget
