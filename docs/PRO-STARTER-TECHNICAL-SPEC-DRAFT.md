# Pro Starter — Technical Build Specification (Draft)

> Planning document only. Do not place paid implementation source in this public repository. The Pro implementation must live in an approved private repository/package or other approved distribution boundary before source development begins.

## 1. Architecture boundary

- Keep the current public Community package and its 40 exported components unchanged.
- Treat Pro Starter as a separate product surface.
- Before writing premium source, establish the approved private repository/package location and access model.
- Do not copy public Community source into a private repository and describe it as exclusive; Pro should contain new, additive implementation and templates.
- No backend, authentication provider, payment processor, analytics service, or customer account system is included in this first UI-only vertical slice.

## 2. DataTable — behavior contract

### Core API concepts
- Generic row type so callers provide typed records.
- Column definitions identify a stable key, header label, cell renderer, and optional sortable/filterable behavior.
- Controlled or internally managed sorting, filtering, pagination, and row selection should be explicitly documented.
- Stable row IDs must be supplied or derived through a documented getRowId callback; never rely on array index when rows can reorder.

### Required states
- Default populated state.
- Loading state with accessible status announcement.
- Empty state with optional recovery action.
- Filtered-empty state with a clear-filters action.
- Error state with retry callback.
- Disabled selection and disabled row-action states where appropriate.

### Interaction and accessibility
- Semantic table markup with caption/accessible name.
- Column headers expose sort state and keyboard-operable sort controls.
- Selection checkboxes have row-specific accessible labels.
- Pagination controls have clear previous/next labels and disabled states.
- Focus indicators remain visible; keyboard users can operate every control.
- Announce meaningful result-count and loading changes without excessive live-region chatter.
- Respect reduced-motion preferences.

### Acceptance tests
- Sort toggles ascending/descending and preserves stable row identity.
- Search/filter narrows rows and clear-filters restores the full dataset.
- Page changes, page-size changes, and empty last-page conditions behave correctly.
- Select-one, select-visible, and clear-selection work as documented.
- Loading, empty, filtered-empty, and error states render correctly.
- Keyboard and accessibility checks cover table controls and status announcements.

## 3. Dashboard Starter — page contract

### Layout
- Responsive application shell with desktop sidebar, compact/mobile navigation, top bar, and page heading.
- Dashboard content uses a responsive grid that collapses cleanly at narrow widths.
- Settings navigation is separate from dashboard navigation but shares the same shell.

### Overview content
- Four KPI cards with labels, values, and clearly labeled sample trend data.
- One primary time-series chart with a selectable date range.
- One secondary breakdown visualization.
- Recent activity list with timestamps and sample labels.
- A data table section using the DataTable implementation.

### Data integrity
- All sample values and activity entries must be visibly identified as demo/sample data.
- No fake live status, real customer metrics, connected analytics, payment totals, or operational claims.
- Date-range controls update the local demo dataset so the UI is meaningfully interactive.
- Chart labels, legends, and summaries remain understandable without relying on color alone.

### Acceptance tests
- Desktop, tablet, and mobile layouts are reviewed at defined viewport widths.
- Sidebar and mobile navigation work by mouse and keyboard.
- Date-range changes update chart and summary values from deterministic fixture data.
- Table filters and pagination work with fixture rows.
- Sample-data labeling is visible and unambiguous.
- Empty/loading/error examples are documented or demonstrable.

## 4. Suggested implementation sequence

1. Approve the private Pro source boundary and repository/package strategy.
2. Build and test the standalone DataTable.
3. Compose the Dashboard Starter using the DataTable and existing Community components.
4. Add deterministic fixtures and interaction tests.
5. Add responsive and accessibility validation.
6. Prepare screenshots, usage docs, and package installation guide.
7. Conduct product, license, and distribution review before any sale.

## 5. Release blockers

- Private source/package boundary not yet established.
- Package format and supported framework/version range not yet approved.
- No final pricing, update-renewal policy, or customer-facing license terms.
- No approved checkout or customer-access workflow.
- No production claims or integrations should be published until actually implemented and verified.
