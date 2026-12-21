# Roadmap and backlog sync

Branch: `chore/roadmap-and-backlog-sync` (from `develop` @ `d36b318`). Documentation-only ODD work unit.

## Specs

- **S1 — Source of truth.** Catalog counts and shipped components are verified against `public-api.ts` and `projects/ng-ui/src/lib`.
- **S2 — Roadmap state.** Components listed as genuinely missing are only those absent from the implemented catalog.
- **S3 — Backlog state.** Obsolete claims (for example deterministic-ID gaps already addressed) are corrected or marked with verification tasks.
- **S4 — Quality.** Run format check and documentation-only validation; no production code change.

## Tasks

| ID  | Specs | Status |
| --- | ----- | ------ |
| T1  | S1-S2 | done   |
| T2  | S3    | done   |
| T3  | S4    | done   |

## Verification

- `public-api.ts`: 99 export statements.
- `projects/ng-ui/src/lib`: 65 directories.
- No roadmap component remains in “genuinely missing”.
- No `Math.random().toString(36)` call remains under `projects/ng-ui/src/lib`.
- `pnpm format:check` passes.
