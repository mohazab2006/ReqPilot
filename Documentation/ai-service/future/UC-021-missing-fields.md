# UC-021: Detect missing fields with AI

## Description

The AI identifies incomplete project items by checking whether important fields appear to be missing or empty.

## Primary Actors

- Project Manager
- Employee

## Preconditions

- User has access to the project.
- Artifact data and field definitions are available.
- AI service is available.

## Main Flow

1. User asks the AI to find incomplete artifacts.
2. AI reviews artifact fields and project context.
3. AI identifies missing or weak fields.
4. AI returns a list of items needing manual review.

## Missing Field Examples

- owner
- priority
- status
- description
- acceptance criteria
- linked ticket
- linked test case

## AI Restrictions

- AI must not fill missing fields automatically.
- AI must distinguish empty data from uncertain inference.

## Output

- Artifact references
- Missing field names
- Suggested follow-up
