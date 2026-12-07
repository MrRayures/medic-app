# /pr [base-branch?]

Code review + Pull Request generation.

## Workflow

### 1. Analyze Changes

- Run `git log [base]..HEAD --oneline` and `git diff [base]...HEAD`
- Default base: main (or master if main doesn't exist)

### 2. Code Review

Analyze each changed file against:

- **Security** — injection, secrets, validation
- **Performance** — re-renders, lazy loading, cleanup
- **Quality** — functions < 30 lines, DRY, no any
- **Conventions** — naming, structure, imports
- **Accessibility** — semantic HTML, ARIA, keyboard
- **Testing** — new features covered, edge cases

Output: | Severity | File:Line | Category | Issue | Suggestion |
Severities: CRITICAL > WARNING > INFO > GOOD

### 3. Draft PR

**Title** (max 70 chars): `type(scope): imperative description`

**Body**:

```markdown
## Summary

- Bullet points explaining WHAT changed and WHY
- Link related issues: Closes #123

## Changes

- Grouped by area (UI, API, Config, Tests)

## Test Plan

- [ ] Manual testing steps
- [ ] Automated tests added/updated
```

### 4. Confirm & Create

- Show review + draft to user, wait for approval
- Use `gh pr create` with approved title and body

## Rules

- Never create a PR without user approval
- Explain WHY, not just WHAT
- If review finds CRITICAL issues, fix before creating PR
