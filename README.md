# AI-Powered Data Table

A modern React application featuring a TanStack Table integrated with an AI-powered conversational interface. Users can filter, sort, and modify data using natural language commands.

## Architecture

- **Frontend**: React, Vite, TypeScript, Tailwind CSS, TanStack Table
- **Backend**: Cloudflare Workers, OpenAI API (GPT-4o-mini)
- **Communication**: Streaming HTTP responses

## Prerequisites

- Node.js (v18+)
- npm or yarn
- OpenAI API Key

## Setup & Running

### 1. Backend (Cloudflare Worker)

The backend acts as a secure proxy to OpenAI.

```bash
cd worker
npm install
```

**Configuration (Critical):**
You must provide your OpenAI API Key for the backend to function.
1. Copy the example file:
   ```bash
   cp .dev.vars.example .dev.vars
   ```
2. Edit `.dev.vars` and add your key:
   ```
   OPENAI_API_KEY=sk-your-openai-key-here
   ```

**Start the Worker:**
```bash
npm run dev
# Server will start on http://localhost:8787
```

### 2. Frontend (React App)

```bash
cd app
npm install
npm run dev
# Client will open on http://localhost:5173
```

## Running Tests

This project uses **Vitest** for testing both frontend and backend.

**Frontend Tests (Logic & Components):**
```bash
cd app
npx vitest run
```

**Backend Tests (Tool Schemas):**
```bash
cd worker
npx vitest run
```

## Features

- **Natural Language Filtering**: "Show me items over $500" (Supports `>`, `<`, `=`, `contains`)
- **Context-Aware Deletion**: "Delete the iPad" (AI resolves "iPad" to the correct ID from the table)
- **Sorting**: "Sort by amount descending"
- **Adding Data**: "Add a Google Pixel for $799"
