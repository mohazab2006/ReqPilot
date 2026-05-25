# UC-018: Detect duplicate project items with AI

## Description

The AI reviews project artifacts, requirements, tickets, issues, and uploaded resources to identify items that appear similar or duplicated.

## Primary Actors

- Employee
- Project Manager

## Preconditions

- User has access to the project.
- Relevant project data has been indexed into the AI retrieval tables.
- AI service is available.

## Main Flow

1. User asks the AI to find duplicates in a project, artifact type, or selected set of items.
2. Backend validates project access.
3. AI service retrieves semantically similar project items.
4. AI compares retrieved items and explains why they may be duplicates.
5. AI returns advisory suggestions with source references.

## Example

> REQ-12 and REQ-19 both describe login timeout behavior. Consider merging them or clarifying the difference.

## AI Restrictions

- AI must not merge, delete, or edit duplicated items automatically.
- AI must explain uncertainty when similarity is weak.

## Output

- Possible duplicate pairs or groups
- Similarity explanation
- Suggested manual follow-up
- Source references
