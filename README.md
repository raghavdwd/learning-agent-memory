# agent-memory

Small Node.js CLI for chatting with OpenAI while storing and retrieving memories with `mem0ai`.

## Prerequisites

- Node.js 18 or newer
- An `OPENAI_API_KEY`
- A running Qdrant instance on `localhost:6333`

## Setup

1. Install dependencies.
2. Copy `.env.example` to `.env` and add your API key.
3. Start Qdrant.

## Run

```bash
npm start -- "Hey, remember me?"
```

The app stores conversation history in the local Qdrant collection named `memories`.