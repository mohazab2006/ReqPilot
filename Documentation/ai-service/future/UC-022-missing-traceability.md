# UC-022: Detect missing traceability with AI

## Description

The AI identifies artifacts that appear to be missing important traceability links.

## Primary Actors

- Project Manager
- Employee

## Preconditions

- User has access to the project.
- Relationship data is available.
- AI service is available.

## Main Flow

1. User asks the AI to review traceability.
2. AI retrieves artifacts and known relationships.
3. AI identifies items that lack expected links.
4. AI explains the missing traceability risk.

## Example

> REQ-22 has no verifying test case linked.

## AI Restrictions

- AI must not create traceability links automatically.
- AI must present missing links as suggestions for manual review.

## Output

- Artifact references
- Missing relationship type
- Explanation
- Suggested manual link
