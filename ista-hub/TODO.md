# TODO - UI Design System Refactor

## Phase 1 (Design System Migration) - Planned Steps
- [ ] Update `src/app/globals.css` to match hybrid SaaS palette:
  - Main background #F8FAFC
  - Sidebar #0F172A
  - Cards #FFFFFF
  - Borders #E2E8F0
  - Primary #2563EB
  - Accent #06B6D4
  - Typography: import/use Inter
- [ ] Update `src/components/layout/DashboardShell.tsx` main container background to light
- [ ] Update `src/components/layout/Navbar.tsx` header background/border/text for light surfaces
- [ ] Update `src/components/layout/Sidebar.tsx` to:
  - Sidebar background #0F172A
  - Sidebar text #CBD5E1
  - Active item #2563EB
  - Hover #1E293B
  - Keep compact icon behavior + active indicator left bar + fixed bottom profile section
- [ ] Ensure ui primitives (Card/Button/Badge/Input/etc.) use the new palette (minimal changes only if needed)
- [ ] Run `npm run build` to verify build passes

## Phase 2+
- [ ] Refactor Dashboard UI
- [ ] Refactor Profiles UI layout
- [ ] Refactor Sidebar/Navbar (post-layout polish)
- [ ] Refactor remaining pages
- [ ] Full QA cycle: route testing, CRUD, responsive, a11y, console errors, performance
