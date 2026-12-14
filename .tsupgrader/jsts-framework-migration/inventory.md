# Framework Migration Inventory

## Scope

- Repository and package: `Gas-Volcan`, single Vite/React frontend at the repository root.
- Source test framework: Vitest 5.0.5, configured in `vite.config.ts`.
- Requested target: Jasmine with Karma.
- Application framework, dev server, production build and application behavior are out of scope.
- No pair-specific guide exists for Vitest to Jasmine/Karma; the available curated guide covers the reverse direction.

## Source setup and baseline

| Area | Source evidence |
|---|---|
| Runtime | Node v22.13.1, npm 10.9.2 (captured by runtime validation); README requires Node 22.13 or newer. `package.json` has no `engines` field. |
| Package manager | `package-lock.json`, lockfileVersion 3. |
| Test scripts | `test: vitest run`; `test:watch: vitest`. |
| Test configuration | `vite.config.ts`: jsdom, `src/test/setup.ts`, `clearMocks: true`. |
| Setup | `src/test/setup.ts` imports `@testing-library/jest-dom/vitest` and registers React Testing Library cleanup with Vitest `afterEach`. |
| Test dependencies | Vitest, jsdom, React Testing Library and jest-dom are development dependencies. |
| Build/lint/dev | `npm run build`, `npm run lint`, `npm run dev`; keep all three unchanged. |
| CI/deployment | No `.github/workflows` files were found in this branch. No test artifact or coverage consumer was found. |
| Browser | Chrome is installed at the standard Windows path; Karma can use ChromeHeadless without downloading a browser. |

### Test inventory

The source suite contains **32 tests across six files**:

| Family/file | Count | Behaviors |
|---|---:|---|
| `src/test/productosService.test.ts` | 12 | Product API requests, authorization, errors and search |
| `src/test/Paginas.test.tsx` | 11 | Catalog, commercial video, contact, selection and order request |
| `src/test/AuthSessionMonitor.test.tsx` | 3 | JWT refresh, expiration and 401 handling |
| `src/test/authPages.test.tsx` | 3 | Registration, login and API conflicts |
| `src/test/EnlacesNavegacion.test.tsx` | 2 | Role-based admin navigation and logout |
| `src/test/CardProducto.test.tsx` | 1 | Product card content and navigation |

The suite uses React Testing Library, Vitest spies/stubbed globals, fake timers,
Vitest `.resolves`/`.rejects`, `expect.objectContaining`, and jest-dom matchers
(`toBeInTheDocument`, `toHaveAttribute`, `toHaveTextContent`).

### Source baseline evidence

Persisted by `typescript_validate_runtime` in standalone mode:

- Build: passed.
- Lint: passed.
- Tests: 32 passed, 0 failed, 0 skipped; Vitest detected.
- Vite development server home probe: HTTP 200.
- Source runtime: Node v22.13.1 / npm 10.9.2.
- Eval plan: `.tsupgrader/runtime-validation/eval-plan.json`.
- Result: `.tsupgrader/runtime-validation/standalone-result.json`.
- The first `npm ci` attempt exceeded the runtime tool's 60-second setup limit;
  a direct `npm ci` then completed successfully in 24 seconds, and the full
  standalone validation passed on retry.

Dependency preflight: package declarations exactly match the lockfile; there
are no git, URL, file or workspace dependencies. `fsevents` is the only
lockfile package marked with an install script. npm reported 12 existing audit
findings during baseline install; dependency remediation is outside this
runner migration.

## Official target guidance reviewed

- Jasmine Node setup and supported runtimes: https://jasmine.github.io/setup/nodejs.html
- Jasmine suites, expectations and lifecycle: https://jasmine.github.io/tutorials/your_first_suite
- Karma configuration and browser launchers: https://karma-runner.github.io/latest/config/configuration-file.html
- Karma preprocessors: https://karma-runner.github.io/latest/config/preprocessors.html
- Karma Jasmine adapter: https://github.com/karma-runner/karma-jasmine
- Karma esbuild preprocessor: https://github.com/marvinhagemeister/karma-esbuild

## Target stack and preliminary evidence

The adapter `karma-jasmine@5.1.0` depends on `jasmine-core ^4.1.0`; therefore
the runtime is pinned to Jasmine Core 4.6.1 (deduped with the adapter), with
matching `@types/jasmine@4.6.6`. The other exact development-tool versions are
Karma 6.4.4, `karma-chrome-launcher` 3.2.0, `karma-esbuild` 2.3.0 and esbuild
0.28.2. No production dependency was changed.

Target checks performed before cutover:

- `npm run test:jasmine`: 32 passed, 0 failed in Chrome Headless 158.
- `npm run test:jasmine:watch`: initial run and a rerun after editing
  `src/test/karma.entry.ts` each reported 32 passing tests.
- `npm test`: was still the source Vitest suite before cutover.
- `npm run build`: passed; TypeScript also type-checks the Jasmine specs.
- `npm run lint`: passed.
- Karma serves the existing `public/images` and `public/video` files during
  component tests; the API base URL is defined as `/api`, matching Vite's
  default.
- The prior hybrid standalone replay passed build, lint, Karma and the HTTP
  probe. Its parser selected Vitest from the unchanged default script, so a
  supplementary assertion verified Karma's `Executed 32 of 32` output.

## Cutover

The user approved patch 7 and the full cutover. `npm test` now runs Karma
single-run; `npm run test:watch` runs Karma watch mode. Vitest, jsdom,
`@testing-library/jest-dom`, Vitest-only setup/configuration and the six source
Vitest files have been removed.

## Final standalone result

The current standalone result is complete with plan hash
`f83e28baf6523e03b0feafb896df33861a6bcde0d31e69a8c95885d5a66b6a21`.
`npm ci`, build, lint, the `npm test` process and the Vite home probe all pass.
The persisted `jasmine-suite-counts` assertion verifies Karma output
`Executed 32 of 32`, i.e. 32 passed and 0 skipped.

The runtime tool identifies Jasmine but cannot parse Karma's output into its
structured `testResults` fields, so `tests-pass` records 0 parsed tests and
uses the documented exit-code fallback. The separate output assertion verifies
the exact target count; this is a parser limitation, not an application failure.

## Contract changes

| Contract | Source value | Target value | Why required | Alternatives considered | Validation evidence | Approval status |
|---|---|---|---|---|---|---|
| Unit-test framework | Vitest 5.0.5 | Jasmine Core 4.6.1 with Karma 6.4.4 and karma-jasmine 5.1.0 | Rubric explicitly names Jasmine and Karma; user requested their use | Keep Vitest; rejected after approval | Source baseline and target each cover 32 tests; target standalone replay passes | approved change |
| `test` command | `npm test` runs `vitest run` | Keep `npm test`, run Karma single-run | Preserve the stable public script while satisfying the rubric | Rename to a new script; rejected because it breaks the existing command contract | Target runtime validation passes; Karma output confirms 32/32 | approved change |
| `test:watch` command | Vitest watch mode | Keep `npm run test:watch`, run Karma auto-watch | Preserve watch-mode behavior and script name | Remove watch script; rejected | Watch mode initial and triggered rerun passed 32/32 | approved change |
| Node runtime floor | README: Node >=22.13; runtime v22.13.1 | Unchanged | Target stack works on the existing runtime; no runtime raise is required | Raise Node floor; unnecessary | Target standalone replay used Node v22.13.1 | preserved |
| Coverage output/provider | No coverage command, threshold or consumer | None; unchanged | No coverage contract exists to migrate | Add coverage tooling; out of scope | Repository search found no coverage consumer | preserved |
| Production dependencies | Unchanged by runner | Unchanged | Test runner is development tooling only | Replace application packages; unnecessary | Dependency sections unchanged; production build passed | preserved |
