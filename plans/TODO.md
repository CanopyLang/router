# canopy/router — TODO

## Status: Has Critical Bug (v1.0.0)

Client-side routing with bidirectional route codecs, guards, hash/path routing modes.

---

## Critical: Bugs to Fix

- [ ] **`runGuardsForEntry` returns `Cmd.none` when guards exist** (~line 502 Router.can) — Guards are defined and tested as types but never actually executed during routing. Implement guard evaluation pipeline (check, async check, redirect).

---

## Features to Add

- [ ] Nested routes — child route matching with layout components
- [ ] Route transitions — enter/exit animations between routes
- [ ] Route data loading — pre-fetch data before route transition (integrates with canopy/http-data)
- [ ] Scroll restoration — save and restore scroll position per route
- [ ] Route-based code splitting — lazy load route modules
- [ ] Breadcrumb generation from route hierarchy
- [ ] `Router.Link` — Typed link component that validates route exists at compile time
- [ ] Query parameter change detection without full route change
- [ ] 404 catch-all route pattern

---

## Test Improvements

- [ ] Good coverage (1 file, 1328 lines, 18 groups) — add regression test for guard execution
- [ ] Add integration tests for full navigation lifecycle
