## Git flow

- Branch features off `develop` as `feature/<name>`, and target PRs at `develop`, even though the default branch on GitHub is `master`.
- Merging to `develop` deploys staging.
- Merging `develop` to `master` deploys production.

## Verifying changes

Run `npm run verify` before calling work finished, and fix whatever it reports. It runs typecheck, lint and tests in that order, stops at the first failure, and needs no database.

## Agent skills

### Issue tracker

Issues are tracked in Linear, project `Awards Night`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), applied as Linear labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`CONTEXT.md` + `docs/adr/` at repo root). See `docs/agents/domain.md`.
