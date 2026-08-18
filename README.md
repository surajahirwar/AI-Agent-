# AI Agent

A learning project: LangChain tools + a Next.js todo app with a chat agent.

## What’s in this repo

- `index.js` — LangChain + OpenRouter weather tool (CLI)
- `todo-app/` — Next.js todo app (MongoDB CRUD) with an AI chat box

The agent can:

- create a todo from a prompt
- search existing todos (MongoDB text index / Atlas Search)

## Setup

### 1. Weather CLI (`index.js`)

```bash
pnpm install
cp .env.example .env
# add OPENROUTER_API_KEY and OPENWEATHER_API_KEY
node index.js "What's the weather in Delhi?"
```

### 2. Todo app + agent

Needs local MongoDB running (`todoapp` database).

```bash
cd todo-app
pnpm install
cp .env.example .env.local
# add OPENROUTER_API_KEY and MONGODB_URI
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

Try in the chat box:

- `Add buy milk`
- `Do I already have something about learning MongoDB?`

## Model

OpenRouter: `meta-llama/llama-3.3-70b-instruct`
