# AI Issues

## AI Chat UX Direction

The app should feel like a requirement management platform first, with an AI assistant always available to help users understand and work with project knowledge.

After login, the user lands on a home page with a greeting and a large AI chat input.

From the sidebar, the user can navigate to requirements, artifact types, relationships, dashboards, and other project tools.

When the user leaves the home page, the same AI assistant becomes a smaller side/chat panel that stays available while the user works.

The MVP does not need permanent ChatGPT-style chat history.

Chat history should stay active during the user session, then reset after logout or automatic session expiration.

Recommended behavior:
- Big home chat and small workspace chat are the same session.
- Route changes should not reset the chat.
- The assistant should keep short session context while the user is logged in.
- Long-term memory should come from project data, uploaded files, artifacts, historical records, and RAG indexing, not saved chat logs.

## Done

# AI-001: FastAPI service foundation
Branch: `ai/ai-001-fastapi-foundation`

# AI-002: Artifact ingestion into pgvector
Branch: `ai/ai-002-artifact-ingestion`

# AI-003: Semantic search endpoint
Branch: `ai/ai-003-semantic-search`

# AI-004: RAG chat endpoint
Branch: `ai/ai-004-rag-chat`

## Next

# AI-005: Requirement wording review
Branch: `ai/ai-005-wording-review`

## Future

# AI-006: Missing acceptance criteria review
Branch: `ai/ai-006-acceptance-criteria`

# AI-007: Missing fields review
Branch: `ai/ai-007-missing-fields`

# AI-008: Test case suggestions
Branch: `ai/ai-008-test-suggestions`

# AI-009: Duplicate detection
Branch: `ai/ai-009-duplicate-detection`

# AI-010: Traceability and relationship suggestions
Branch: `ai/ai-010-traceability-relationships`

# AI-011: Conflict detection
Branch: `ai/ai-011-conflict-detection`

# AI-012: Historical context reasoning
Branch: `ai/ai-012-history-reasoning`

# AI-013: Next-step guidance
Branch: `ai/ai-013-next-steps`
