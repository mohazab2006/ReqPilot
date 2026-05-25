# UC-023: Suggest relationships with AI

## Description

The AI suggests possible relationships between project items based on semantic similarity, shared context, and project history.

## Primary Actors

- Project Manager
- Employee

## Preconditions

- User has access to the project.
- Project artifacts and relationship types are available.
- AI service is available.

## Main Flow

1. User asks the AI to suggest relationships.
2. AI retrieves related artifacts, tickets, issues, tests, and documents.
3. AI identifies possible relationship candidates.
4. AI explains why each relationship may be useful.

## Relationship Suggestions

- requirement relates to issue
- test case verifies requirement
- requirement depends on another requirement
- issue blocks a requirement
- two entities are historically connected

## Example

> ISSUE-44 appears related to REQ-12. Consider linking them.

## AI Restrictions

- AI must not create relationships automatically.
- User must manually approve and create links.

## Output

- Source item
- Suggested target item
- Suggested relationship type
- Reasoning
