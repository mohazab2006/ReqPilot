# UC-027: Suggest next steps with AI

## Description

The AI recommends what project users should focus on next based on duplicate items, missing fields, missing traceability, conflicts, and weak requirements.

## Primary Actors

- Employee
- Project Manager

## Preconditions

- User has access to the project.
- Project artifacts and AI review signals are available.
- AI service is available.

## Main Flow

1. User asks the AI what to work on next.
2. AI reviews project context and QA findings.
3. AI prioritizes suggested next steps.
4. AI explains why each step matters.

## Example

> Start by resolving duplicate authentication requirements, then add missing acceptance criteria to high-priority requirements, then link untested requirements to test cases.

## AI Restrictions

- AI must not assign work automatically.
- AI must not modify project data automatically.

## Output

- Prioritized next steps
- Reasoning
- Related artifact references
