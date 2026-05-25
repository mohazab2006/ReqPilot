# UC-026: Explain historical context with AI

## Description

The AI uses project history, logs, tickets, relationships, and uploaded documentation to explain why a project item or decision exists.

## Primary Actors

- Employee
- Project Manager

## Preconditions

- User has access to the project.
- Historical context has been indexed or is available through project data.
- AI service is available.

## Main Flow

1. User asks a historical question.
2. AI retrieves relevant logs, tickets, documents, artifacts, and relationships.
3. AI summarizes the likely historical reason.
4. AI cites the context used.

## Example Prompts

- “Why was this requirement added?”
- “Why did we make this decision?”
- “What issue caused this change?”
- “How did this feature evolve over time?”

## AI Restrictions

- AI must not invent history when context is missing.
- AI must say when evidence is weak or unavailable.

## Output

- Historical explanation
- Supporting sources
- Confidence/uncertainty note
