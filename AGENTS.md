# Working on Localiento

Localiento is an independent, student-built Sarmiento campus map for new students.
Keep it focused on campus exploration and finding buildings, floors, and places.
The implementation is static HTML, CSS, and JavaScript, built with Bun. Framework
or backend migrations require an explicit scope change. Treat older planning
documents as historical; inspect the current code before restoring planned work.

## Read the relevant context

- For product scope and setup, read [README.md](README.md).
- Before changing code or preparing a contribution, read
  [CONTRIBUTING.md](CONTRIBUTING.md).
- Before changing campus data or geometry, read
  [the map-update workflow](docs/map-updates.md).
- Before changing the vendored parser or compiler, read
  [its upstream record](vendor/campus-map-builder/UPSTREAM.md). Preserve the MIT
  notice and document local extensions.
- For implementation decisions, consult [the design notes](docs/implementation.md).
  Historical check results there are not evidence that a new change passes.

## Work and publication

- Inspect the working tree first and preserve edits made by the user or others.
- Use one feature or fix branch per task, based on updated `main`. Identify any
  dependency on an unmerged branch and keep the review scope clear.
- Use signed Conventional Commits and verify new commits with `git verify-commit`.
  Keep branch guards enabled and update `main` through pull requests.
- Write PR bodies using [the `/pr` template](.github/pull_request_template.md):
  Summary with a small diagram or diff sketch, before/after Evidence, and Merge
  Danger with Door and Blast Radius. Report only checks actually performed.
- A request for a list, ideas, or a draft stays in chat. Create, reopen, close, or
  delete GitHub issues only when the user explicitly requests that action.
- Leave unrelated beginner contribution tasks available for classmates.
- Leave PR merging to the maintainer unless asked. Merging to `main` triggers
  [the Pages workflow](.github/workflows/pages.yml), which publishes only `dist/`.

## Map data and behavior

- [data/sarmiento.scene.json](data/sarmiento.scene.json) is the editable source.
  Rebuild [public/map.json](public/map.json); never hand-edit compiled geometry.
  Commit the scene and regenerated map together when the scene changes.
- Preserve stable building and destination IDs. Display names can differ from
  IDs, and compiled owner indexes are temporary array positions.
- PhilChi and PhilChi 2 are distinct buildings. Match the user's screenshot or
  named destination before changing either. "Mystery PE Room" is intentional.
- Preserve Platform 1's local canopy extension when replacing builder exports;
  the map-update guide explains the fields and upstream compatibility limit.
- Building selection highlights the whole building. Floor selection or a direct
  room result highlights its floor; room entries are not exact indoor positions.
- Preserve zoom when selecting destinations or resizing the mobile panel.
  About stays open on backdrop clicks; X and native keyboard dismissal work.
- Geometry is schematic, not a route graph. Add only locations and corrections
  supplied or verified by the maintainer; keep uncertainty explicit.

## Checks and presentation

- Reproduce behavior bugs with a focused regression test. Run `bun run check`
  for behavior changes; it covers data tests, compilation, and Chromium tests.
- Review affected desktop and phone layouts, keyboard focus, and long labels.
  For toolkit geometry changes, also verify import/export, all four views, and
  the upstream smoke suite from a toolkit checkout.
- For documentation-only changes, check links and `git diff --check`; a full
  browser run is unnecessary unless the documented behavior also changes.
- Keep the burgundy and neutral palette, self-hosted fonts, and shared SVG icon.
  Use plain language without em dashes or decorative emojis in documentation.
- Match privacy notices to actual behavior. Changes to storage, analytics,
  remote requests, or contact handling must update the relevant notice.
- Keep credentials, local caches, original private records, and generated build
  directories out of commits. Use tracked tools; `.cache/` helpers are local
  scratch work, not project dependencies.
