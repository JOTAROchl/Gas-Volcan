# Jasmine/Karma Migration Plan

Source: Vitest 5.0.5. Target: Jasmine Core 4.6.1 with Karma 6.4.4. Package: repository
root. The migration keeps the source runner available until the target suite
and runtime checks pass; final script/dependency cutover is a separate approval
gate.

## Work items

| ID | Work item | Dependencies | Target and validation | Status |
|---|---|---|---|---|
| M1 | Record source inventory and baseline | None | 32 Vitest tests, lint, build and Vite HTTP probe captured by standalone runtime validation | Done |
| M2 | Add Jasmine/Karma target alongside Vitest | M1 | Add adapter-compatible Jasmine Core 4.6.1/Karma 6.4.4 stack, esbuild preprocessor, Chrome launcher and typings; add Karma config and isolated target entry | Done |
| M3 | Port all test behavior to Jasmine | M2 | Port all six source test families and all 32 assertions, including spies, fetch replacement, asynchronous expectations, timers and DOM assertions; target suite reports 32 passing tests | Done |
| M4 | Restore cross-cutting parity | M3 | Preserve React Testing Library cleanup, fake-timer and mock isolation, `/api` handling, public media assets and deterministic browser startup; build, lint, source Vitest and Karma watch reruns pass while both runners coexist | Done |
| M5 | Run target validation independently | M4 | Replay the target eval plan in standalone mode; require build, lint, test, test-count and HTTP assertions; compare its persisted result with the preserved source result | Done |
| M6 | Request cutover approval | M5 | Present exact commands and differences; do not remove Vitest or change the default `test` command until the user approves | Done: user approved |
| M7 | Cut over and remove source runner | M6 | Make `npm test` and `npm run test:watch` execute Karma, remove Vitest-only config/setup/dependencies, then rerun the full target plan | Done |
| M8 | Final report and branch handoff | M7 | Verify clean build/test/lint/runtime results and update `completion-report.md`; commit and push patch 7 | In progress |

## Target design

- Use Jasmine Core 4.6.1 matchers and spies, with Karma 6.4.4 as the browser test runner.
- Bundle TS/TSX tests through the Karma esbuild preprocessor, preserving Vite's
  existing application build and dev-server configuration.
- Keep target tests alongside the current Vitest files during parity validation;
  use distinct filenames so Vitest does not discover Jasmine globals.
- Use the installed ChromeHeadless executable; do not download another browser.
- Do not install the optional Playwright recording packages. The user chose the
  HTTP-probe runtime-validation fallback.
- Retain the current `test` and `test:watch` script names at cutover.
- Do not change production dependencies, application startup, Node floor or
  coverage contracts.

## Contract changes

| Contract | Source value | Target value | Why required | Alternatives considered | Validation evidence | Approval status |
|---|---|---|---|---|---|---|
| Unit-test framework | Vitest 5.0.5 | Jasmine Core 4.6.1 with Karma 6.4.4 and karma-jasmine 5.1.0 | Explicit rubric requirement and user request; the adapter requires Jasmine 4 | Keep both runners; not selected | Source baseline and target each cover 32 tests; final replay passes | approved change |
| `test` | `vitest run` | Karma single-run | Preserve command name while using required framework | Rename to a new script; rejected to preserve consumers | Standalone target replay passes; output assertion confirms 32/32 | approved change |
| `test:watch` | Vitest watch | Karma auto-watch | Preserve named watch workflow | Delete script; rejected | Karma watch initial and triggered rerun passed 32/32 | approved change |
| Runtime floor | Node >=22.13 in README | No change | Target requires no runtime raise | Raise floor; not needed | Standalone result uses Node v22.13.1 | preserved |
| Coverage contract | None | None | No existing output/threshold to preserve | Add coverage integration; out of scope | No repository consumer found | preserved |
| Production dependency set | Unchanged | Unchanged | Tooling-only migration | Substitute runtime dependencies; unnecessary | Production build must pass | preserved |

## Approval gate

The user approved the cutover and patch 7. The source runner, Vitest-only
configuration, setup and test files have been removed. Final standalone
validation passes with plan hash
`f83e28baf6523e03b0feafb896df33861a6bcde0d31e69a8c95885d5a66b6a21`;
the dedicated output assertion confirms all 32 tests passed with no skips.
The runtime result parser cannot extract counts from Karma output, so its
`tests-pass` assertion falls back to the successful process exit code. The
standalone result preserves this limitation transparently.
