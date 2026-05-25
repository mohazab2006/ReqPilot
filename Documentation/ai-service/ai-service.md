# AI System

## Description

The AI system is a project-aware assistant for a requirements and engineering knowledge platform.

It is not intended to behave like a generic chatbot. It should understand the project context stored in the platform, including requirements, entities, traceability links, tickets, uploaded documents, historical decisions, and logs.

The long-term goal is to make the AI assistant act as a project brain for engineering teams.

For the MVP, the AI is advisory only. It can answer questions, summarize information, and provide suggestions, but it cannot directly create, edit, delete, or approve project data.

---

# Platform Context

The platform combines:
- Requirements management
- Traceability
- Custom entities and fields
- Relationship management
- AI-assisted project knowledge retrieval

The system is inspired by tools such as IBM DOORS and Helix ALM, but redesigned for modern engineering teams.

---

# High-Level Architecture

```text
Next.js Frontend
        |
Spring Boot Backend
        |
PostgreSQL Database

Spring Boot Backend
        |
FastAPI AI Service
        |
LLM + RAG + Vector Search
```

## Repository Structure

```text
project-root/
|
├── frontend/        # Next.js frontend
├── backend/         # Spring Boot backend
├── ai-service/      # FastAPI AI service
└── documentation/
```

---

# Team Responsibilities

## Frontend Developer

Responsible for:
- Next.js frontend
- Dashboards
- Chatbot UI
- Project workspace
- Requirement views
- Overall UX

## Backend Developer

Responsible for:
- Java Spring Boot backend
- PostgreSQL database
- Requirements and entities
- Traceability
- Permissions
- Authentication
- REST APIs

## AI Developer

Responsible for:
- FastAPI AI service
- RAG and retrieval
- Embeddings and vector search
- Chatbot logic
- Duplicate detection
- Summaries
- AI suggestions
- QA and review features

---

# Project Scope

The platform supports:
- Requirements
- Tickets/issues
- Traceability links
- Relationship types
- Custom entities
- Custom fields
- Team/project organization
- Role-based permissions

Example relationship types:
- verifies
- depends_on
- duplicates
- blocks
- relates_to

---

# User Roles

## Employee

Lowest-level project member.

Can:
- View information
- Use the AI chatbot
- Ask questions
- Receive suggestions

Cannot:
- Directly manage core project data

## Project Manager

Responsible for project management and requirement organization.

Can:
- Create, edit, and delete requirements
- Manage entities and relationships
- Use the AI chatbot
- Review AI suggestions manually

## Admin

Responsible for organization-level administration.

Can:
- Manage users
- Assign roles
- Manage access and settings

## Super Admin

Responsible for full system-level administration.

Can:
- Access all system-level administrative capabilities

---

# AI Scope

The AI is scoped per project/team.

Conceptually:

```text
Organization
 └── Team
      └── Project
           └── AI Assistant
```

Each project has:
- Isolated context
- Isolated memory
- Isolated retrieval scope
- Isolated permissions

The AI must only use context that the current user is allowed to access.

---

# AI Goals

The AI should:
- Answer project-related questions
- Summarize requirements, documents, logs, and historical information
- Explain project history
- Explain why decisions were made when supporting context exists
- Detect duplicate requirements or entities
- Suggest better wording
- Suggest possible test cases
- Suggest possible next steps
- Identify missing traceability
- Identify poorly written requirements
- Provide QA-style review for requirements and entities

The AI should behave similarly to an engineering copilot, but for requirements and project management.

Example uses:
- Suggest a better requirement description
- Suggest test cases for a requirement
- Detect vague wording
- Detect duplicate requirements
- Suggest missing links between requirements, tickets, and tests

---

# MVP Restrictions

For the MVP, the AI is advisory only.

The AI cannot:
- Create entities automatically
- Edit entities automatically
- Delete entities
- Autonomously apply changes
- Bypass permissions
- Modify core backend-owned tables directly

The AI can only:
- Answer questions
- Summarize information
- Provide suggestions
- Support manual user review

All changes to project data remain fully controlled by users.

For the MVP, suggestions exist only inside the chatbot conversation.

---

# AI Context Sources

For the MVP, the AI learns from:
- Requirements
- Entities
- Traceability links
- Relationships
- Tickets/issues
- Uploaded documentation/files
- Logs
- Historical project information

Supported uploads may include:
- PDFs
- Markdown files
- Text files
- Technical specs
- Design documents
- Code snippets/files
- Logs
- Meeting notes

Future integrations may include:
- GitLab
- Jira
- Codebase analysis

---

# RAG and Memory

The AI uses retrieval augmented generation (RAG).

Instead of permanently training a model on company data:
1. Relevant project information is retrieved.
2. Retrieved context is injected into the prompt.
3. The LLM generates a grounded response.

The AI should develop project memory over time from project history, uploaded resources, and platform data.

Example questions:
- "Why was this decision made in January 2014?"
- "What changed in the authentication requirements?"
- "Which requirements have no tests?"
- "Find duplicate authentication requirements."
- "Summarize these logs."
- "What should we work on next?"

---

# Technical Architecture

The AI service is built separately from the Spring Boot backend.

## AI Stack

- FastAPI
- Python
- OpenAI API or compatible LLM
- PostgreSQL
- pgvector
- RAG pipeline

## Database Ownership

Spring Boot owns:
- Requirements
- Entities
- Projects
- Users
- Relationships
- Tickets/issues
- Permissions
- Authentication

FastAPI owns:
- AI retrieval logic
- Embeddings
- Vector search
- AI-specific tables

FastAPI may read core tables when needed for retrieval, but should not modify them directly.

FastAPI may write only to AI/vector-related tables.

Example AI tables:
- ai_documents
- ai_chunks
- ai_embeddings

---

# Planned AI Features

## Current MVP

- Project chatbot
- Requirement QA
- Duplicate detection
- Requirement summarization
- Log summarization
- Test suggestion generation
- Guidance and next-step suggestions
- Uploaded document retrieval

## Future Vision

- Jira integration
- GitLab/codebase understanding
- Long-term project memory
- Release summaries
- AI-assisted requirement creation
- Approval workflows
- Engineering trajectory analysis

---

# Current Development Status

- Frontend uses Next.js
- Backend uses Java Spring Boot
- AI service uses FastAPI
- Docker/Postgres setup may be added later
- AI service is currently being developed independently
- AI service may initially use mocked requirement data until backend integration is ready
