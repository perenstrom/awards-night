# Issue tracker: Linear

Issues and specs for this repo live in Linear, in the [Awards Night](https://linear.app/per-enstrom/project/awards-night-9283b2aa188d) project (`P-PER-3`), team `PER`. Use the connected Linear MCP tools for all operations. GitHub Issues is not used for new work.

## Conventions

- **Create an issue**: `save_issue` without an `id`, with `team: PER` and `project: P-PER-3`.
- **Read an issue**: `get_issue` with the `PER-<n>` identifier, plus `list_comments` for the discussion. Closed tickets get archived to stay under the free plan's issue cap; a `PER-` ID that Linear doesn't have is in `docs/ticket-ledger.md`, with pointers to any ADR or CONTEXT.md entry it produced.
- **List issues**: `list_issues` with `project: P-PER-3`, filtering by label or state. Pass `includeArchived: true` when looking for old tickets.
- **Comment on an issue**: `save_comment` with `issueId`.
- **Apply / remove labels**: `save_issue` with `addLabels` / `removeLabels`. Don't use `labels`, which replaces the full set.
- **Close**: comment with the reason, then `save_issue` with `state: Done`, or `state: Canceled` if it won't be actioned.

If no Linear MCP server is connected, tell the user what change you would make and ask them to apply it in Linear.

## When a skill says "publish to the issue tracker"

Create a Linear issue in the Awards Night project.

## When a skill says "fetch the relevant ticket"

Read the issue and its comments, using the identifier or URL the user provided.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single issue with **child** issues as tickets.

- **Map**: an issue labelled `wayfinder:map`, holding the Notes / Decisions-so-far / Fog body.
- **Child ticket**: a sub-issue of the map (`parentId`), labelled `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Once claimed, it is assigned to the driving dev.
- **Blocking**: Linear's native relations, set with `blockedBy` on `save_issue` and read with `get_issue` and `includeRelations: true`. A ticket is unblocked when every blocker is completed or canceled.
- **Frontier query**: list the map's open sub-issues, drop any with an open blocker or an assignee; first in map order wins.
- **Claim**: `save_issue` with `assignee: me`, the session's first write.
- **Resolve**: comment with the answer, set `state: Done`, then append a context pointer (gist + link) to the map's Decisions-so-far.
