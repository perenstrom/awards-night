## Git flow

- Branch features off `develop` as `feature/<name>`, and target PRs at `develop`, even though the default branch on GitHub is `master`.
- Merging to `develop` deploys staging.
- Merging `develop` to `master` deploys production.

## Agent skills

### Issue tracker

Issues are tracked in Linear, project `Awards Night`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), applied as Linear labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`CONTEXT.md` + `docs/adr/` at repo root). See `docs/agents/domain.md`.
