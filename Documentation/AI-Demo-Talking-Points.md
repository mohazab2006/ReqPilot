## What We Built

We built a project-aware AI assistant for a requirements management platform.

The AI is not meant to be a generic chatbot. It is designed to answer questions about project artifacts, requirements, relationships, traceability, and project context.

For the MVP, the AI is advisory only. It can answer questions, summarize context, and provide suggestions, but it cannot create, edit, delete, or approve project data.

## AI Stack

The AI service uses:

```text
FastAPI
Python
PostgreSQL
pgvector
Ollama
llama3.2:3b
nomic-embed-text
```

We used Ollama so the AI can run locally without needing an OpenAI API key.

The chat model is:

```text
llama3.2:3b
```

The embedding model is:

```text
nomic-embed-text
```

Embeddings are stored in PostgreSQL using pgvector.

## How It Connects

The frontend does not call the AI service directly.

The flow is:

```text
Frontend
  -> Spring Boot backend
    -> FastAPI AI service
      -> Ollama + pgvector/Postgres
```

This keeps Spring Boot as the main public API layer. It also means permissions and project access can stay controlled by the backend.

## How RAG Works

The AI uses Retrieval Augmented Generation, or RAG.

That means we are not permanently training a model on company data. Instead:

```text
1. Project artifacts are read from Postgres.
2. The AI service turns them into searchable chunks.
3. Ollama creates embeddings for those chunks.
4. The embeddings are stored in ai_* tables using pgvector.
5. When a user asks a question, the AI searches for relevant chunks.
6. The relevant project context is sent to the chat model.
7. The model answers based on that retrieved context.
```

If there is no matching project context, the assistant explains that project
artifacts need to be synced instead of inventing an answer.

Simple greetings and help questions still work without project context. For
example, if a user says "hi", the assistant can introduce what it helps with.
For project-specific questions, it requires synced artifact context.

For demo purposes, the assistant should still give a useful explanation even
when there is not much data. It should explain what is missing and what the
next step is, instead of just saying "I don't know."

## Database Ownership

Spring Boot owns the core project data:

```text
projects
artifacts
artifact types
relationships
users
permissions
```

The AI service only owns AI-related tables:

```text
ai_documents
ai_chunks
ai_embeddings
```

The AI service may read project data, but it should not directly modify core project data.

## Current AI Endpoints

Spring Boot exposes:

```http
POST /aiintegration/askai/{question}
POST /aiintegration/ingest/artifacts
```

Spring Boot forwards those calls to FastAPI:

```http
POST /api/chat
POST /api/ingest/artifacts
```

## Current Status

The AI pipeline is working.

We verified:

```text
Spring Boot -> FastAPI -> Postgres/Ollama -> AI response
```

Right now, if the AI says something like:

```text
I cannot find enough synced project context yet.
```

that is expected when there are no real artifacts indexed yet. It means the AI
service is working, but there is no artifact content in the RAG index yet.

Once the backend artifact endpoints are finished and real artifacts exist in the database, we can sync the AI context and the assistant will answer questions about those artifacts.

The assistant can still respond to general greetings and explain what it can do,
but it will not make up project facts without indexed project data.

Examples:

```text
User: hi
AI: Hi. I can help with requirements, artifacts, traceability, and project context.
```

```text
User: what are we working on?
AI: I do not have synced artifact data yet, so I cannot name real due dates or
current work from the project. For the demo, the intended workflow is to create
or load artifacts, define relationships, run Sync AI Context, then ask me again.
```

```text
User: find duplicate requirements
AI: I do not have synced artifact data yet, so I cannot review real project
items. Once artifacts are synced, I can help look for duplicate wording, missing
acceptance criteria, missing traceability links, relationship suggestions, and
possible test cases.
```

## What To Say In The Demo

Simple version:

```text
We built the AI as a separate FastAPI service. The frontend talks to Spring Boot, and Spring Boot forwards AI requests to FastAPI. The AI uses local Ollama models, so we do not need an OpenAI key for the MVP. Project data is indexed with embeddings and stored in Postgres using pgvector. When the user asks a question, the AI retrieves relevant project context and answers from that context only.
```

Important point:

```text
The AI is advisory. It does not directly modify requirements or relationships. Users remain in control of all project data.
```

## Good Demo Line

```text
The AI is already connected end to end. The remaining step is feeding it real artifact data from the backend so it can answer project-specific questions instead of saying there is not enough context.
```
