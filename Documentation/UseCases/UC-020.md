# UC-020: Detect missing acceptance criteria with AI

## Description

The AI identifies requirements or artifacts that do not define clear success conditions.

## Primary Actors

- Project Manager
- Employee

## Preconditions

- User has access to the project.
- Artifact text and field data are available.
- AI service is available.

## Main Flow

1. User asks the AI to check acceptance criteria.
2. AI reviews selected artifacts or retrieved project context.
3. AI identifies items with unclear or missing success conditions.
4. AI suggests acceptance criteria that a user can review manually.

## Example

> This requirement does not define how success will be measured. Consider adding acceptance criteria.

## AI Restrictions

- AI must not add acceptance criteria automatically.
- AI suggestions remain advisory.

## Output

- Artifact references
- Missing acceptance criteria warnings
- Suggested acceptance criteria
