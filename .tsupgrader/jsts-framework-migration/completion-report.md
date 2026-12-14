# Migration complete

The Vitest-to-Jasmine/Karma migration is complete on branch
`gas-el-volcan-migrado-parche7`.

## Validation evidence

- Source baseline: 32 Vitest tests passed, with 0 failures and 0 skips.
- Final standalone result: complete, recorded after the cutover, with plan hash
  `f83e28baf6523e03b0feafb896df33861a6bcde0d31e69a8c95885d5a66b6a21`.
- Clean `npm ci`, production build, lint, `npm test`, and Vite home probe all
  passed on Node v22.13.1; the HTTP probe returned 200.
- Karma output assertion confirms `Executed 32 of 32`: 32 passed, 0 failed,
  0 skipped. The watch-mode smoke test also confirmed an initial and triggered
  rerun with all 32 tests.
- `npm test` now runs Karma single-run; `npm run test:watch` runs Karma watch.
- Vitest, jsdom, `@testing-library/jest-dom`, Vitest-only setup/configuration,
  and the six source Vitest spec files have been removed.
- Production dependencies, the Node runtime floor, Vite app startup/build and
  app behavior were preserved. No CI test consumers or coverage outputs were
  found.

## Validation limitation

The runtime tool identifies Jasmine but does not parse Karma's output into its
structured `testResults` fields. Its `tests-pass` assertion therefore uses the
documented exit-code fallback and records 0 parsed tests. The persisted
`jasmine-suite-counts` assertion independently checks the exact Karma
`Executed 32 of 32` result, so the expected target count and zero skips are
verified without fabricating parser data.

## Contract changes

| Contract | Source value | Target value | Why required | Alternatives considered | Validation evidence | Approval status |
|---|---|---|---|---|---|---|
| Unit-test framework | Vitest 5.0.5 | Jasmine Core 4.6.1 with Karma 6.4.4 | The rubric names Jasmine and Karma; user requested migration | Keep Vitest; rejected after approval | Source baseline and target each cover 32 tests | approved change |
| `test` script | `vitest run` | Karma single-run, same script name | Preserve command contract | New name; rejected | Target standalone validation passes; output assertion confirms 32/32 | approved change |
| `test:watch` script | Vitest watch | Karma watch, same script name | Preserve watch workflow | Remove watch command; rejected | Initial and triggered watch runs passed 32/32 | approved change |
| Node runtime floor | Node >=22.13 | Unchanged | Target requires no runtime raise | Raise floor; unnecessary | Validation ran on Node v22.13.1 | preserved |
| Coverage | Not configured | Not configured | No existing consumer | Add coverage; out of scope | No coverage consumer found | preserved |
| Production dependencies | Unchanged | Unchanged | Tooling-only migration | Replace application packages; unnecessary | Dependency sections unchanged; production build passed | preserved |
