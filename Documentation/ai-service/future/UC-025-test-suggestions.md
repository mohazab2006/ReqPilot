# UC-025: Suggest test cases with AI

## Description

The AI suggests possible test cases based on requirement or artifact content.

## Primary Actors

- Project Manager
- Employee

## Preconditions

- User has access to the project.
- Requirement or artifact text is available.
- AI service is available.

## Main Flow

1. User asks the AI to suggest tests for an artifact.
2. AI reviews artifact content and related context.
3. AI proposes test cases and expected outcomes.
4. User manually decides whether to create tests.

## Example

> A test case should verify that inactive users are logged out after the defined timeout period.

## AI Restrictions

- AI must not create test cases automatically.
- AI must not claim generated tests are complete.

## Output

- Suggested test title
- Test purpose
- Preconditions
- Expected result
