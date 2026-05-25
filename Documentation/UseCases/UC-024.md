# UC-024: Detect conflicts with AI

## Description

The AI identifies requirements or project items that may contradict each other.

## Primary Actors

- Project Manager
- Employee

## Preconditions

- User has access to the project.
- Relevant artifacts are indexed.
- AI service is available.

## Main Flow

1. User asks the AI to find conflicts.
2. AI retrieves potentially related artifacts.
3. AI compares statements for contradictions.
4. AI explains possible conflicts and cites sources.

## Example

> REQ-1 says passwords expire every 30 days, but REQ-2 says passwords never expire.

## AI Restrictions

- AI must not decide which requirement is correct.
- AI must recommend manual review for conflicts.

## Output

- Conflicting item references
- Conflict explanation
- Suggested manual resolution path
