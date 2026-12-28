# AGENTS.md — Student Dashboard Figma UI Implementation

## Mission

Recreate the **student-facing dashboard and its related student pages** to match the supplied Figma design as closely and accurately as possible.

Treat the Figma file and any accompanying Figma export/assets folder as the **source of truth for the UI**. Inspect the design before changing code. Implement the visual design in the existing application while preserving all current APIs, business logic, data flows, routes, permissions, and user-facing functionality.

**Primary objective:** achieve high visual fidelity to Figma without changing application behaviour.

---

## 1. Scope and boundaries

### In scope

- Student dashboard / student home page.
- Pages and screens that are part of the student experience and are clearly represented in, or required by, the supplied Figma design.
- Student-specific navigation, menus, tabs, cards, tables, forms, dialogs, empty states, loading states, and responsive layouts shown in the design.
- Student-specific styling and components needed to implement those screens.
- Missing student-page UI sections or layouts that are present in Figma but absent from the current implementation.

### Out of scope

- Admin, instructor, teacher, organisation, parent, or other non-student interfaces.
- Backend services, database schemas, API endpoints, API request/response contracts, authentication, authorisation, and business rules.
- Existing functionality that is not part of the requested visual update.
- Unrelated refactoring, dependency upgrades, architecture changes, or code cleanup.

Do not modify non-student pages as part of this task. If a shared component is used by both student and non-student areas, prefer a student-specific variant, wrapper, or scoped style. Change the shared component itself only when it is demonstrably safe and does not alter other areas.

If the intended student-page scope is unclear, inspect the app routes, navigation, page relationships, and Figma frames. Make the smallest reasonable scope decision and record any unresolved ambiguity rather than redesigning unrelated pages.

---

## 2. Non-negotiable behaviour-preservation rules

The task is a **UI implementation**, not a feature or backend change.

- Do not add, remove, rename, or modify API endpoints.
- Do not change HTTP methods, URLs, query parameters, headers, payloads, response handling, or API data contracts.
- Do not replace real API data with mock, hard-coded, or fabricated data.
- Do not change authentication, authorisation, role checks, permissions, or session handling.
- Do not change business logic, calculations, validation rules, state transitions, or data mutations.
- Do not remove or disable existing actions to make the screen look like the design.
- Do not change route paths, navigation destinations, deep links, or page access rules.
- Preserve existing loading, success, error, empty, and permission states. Restyle them only where the design provides a corresponding treatment.
- Preserve form submission behaviour, field names, validation, and event handlers.
- Preserve pagination, filtering, sorting, search, tabs, downloads, uploads, and other existing interactions.
- Do not alter database models, server code, environment variables, or API configuration.

You may reorganise presentation markup and introduce presentational components, but keep existing data-fetching hooks, service calls, mutations, state ownership, and event-handler behaviour intact. Do not make a visual redesign dependent on a changed API or altered business logic.

If a Figma screen appears to require data or behaviour that the current application does not support, do not invent an API or silently change functionality. Implement the visual structure using the existing available data and report the gap.

---

## 3. Required discovery phase — do this before coding

Do not start by guessing styles or immediately replacing page markup. First inspect the repository and design source.

### 3.1 Understand the application

1. Inspect the project structure, framework, package scripts, routing, styling approach, component library, and existing design tokens.
2. Locate the student dashboard route and every related student route represented in the Figma design.
3. Trace each target page's current components, data-fetching hooks, API/service functions, state, event handlers, and navigation.
4. Identify shared components and determine whether they are also used outside the student experience.
5. Run the existing application and relevant tests, where practical, to establish a baseline. Record existing errors separately from errors introduced by this task.

### 3.2 Inspect the complete Figma source

Inspect the supplied Figma file and all relevant folders/exports before implementing the UI. Do not inspect only the first screen or rely only on a thumbnail.

For every relevant student frame or page, examine:

- Frame dimensions and intended viewport size.
- Page hierarchy, section order, alignment, and content grouping.
- Auto Layout direction, wrapping, alignment, spacing, padding, and item gaps.
- Constraints, resizing behaviour, fixed and fill sizing, min/max dimensions, and overflow.
- Grid structure, columns, rows, and proportions.
- Component variants, instances, nested components, and reusable patterns.
- Typography: font family, weight, size, line height, letter spacing, text alignment, and text transformation.
- Colours: backgrounds, surfaces, borders, text, icons, semantic colours, gradients, and opacity.
- Box model: width, height, padding, margin/gap, border, radius, shadow, and sizing behaviour.
- Navigation, icons, illustrations, images, logos, and other assets.
- Hover, focus, active, selected, disabled, loading, empty, and error states when present.
- Responsive or alternate frame layouts, if supplied.

Inspect the Figma assets folder as well. Reuse the supplied assets when they correspond to the design. Do not replace a provided logo, icon, image, or illustration with an arbitrary substitute.

### 3.3 Build a design inventory

Before implementation, create a concise internal inventory or project note containing:

- Figma frame name → application route → current page/component mapping.
- Shared visual tokens: font families, type scale, weights, line heights, colour palette, spacing scale, radii, borders, shadows, and breakpoints where identifiable.
- Reusable UI patterns: headers, sidebars, navigation, cards, tables, buttons, inputs, badges, tabs, and other repeated components.
- Required assets and their source paths.
- Missing sections or layout differences between the existing student pages and Figma.
- Any design details that cannot be determined from the supplied source.

Use measured values from Figma wherever they are available. Do not invent exact values when they are not available; infer cautiously from repeated patterns and keep those inferences consistent.

---

## 4. Design fidelity requirements

Figma is the visual reference. The implementation should match it, not merely resemble its general style.

### Typography

- Use the exact font family supplied or specified by Figma, subject to the assets and licensing available in the project.
- Match font size, weight, line height, letter spacing, text alignment, and casing.
- Preserve the visual hierarchy between page titles, section headings, labels, body text, helper text, and metadata.
- Do not apply one generic font size or weight to all elements.
- Avoid substituting fonts or using arbitrary browser defaults when the design specifies typography.

### Colours and visual theme

- Match the Figma colour values for primary, secondary, background, surface, text, muted text, border, and semantic states.
- Reuse existing project tokens when they match the design. Otherwise introduce clearly named, appropriately scoped student UI tokens.
- Do not introduce a new colour palette, gradients, shadows, or decorative effects that are not supported by the design.
- Check contrast and preserve clear visual hierarchy without drifting from the reference.

### Layout and box model

- Match the Figma structure, section order, alignment, dimensions, spacing, padding, gaps, borders, radii, and shadows.
- Reproduce Auto Layout behaviour using the project's layout system (for example, Flexbox or CSS Grid) rather than relying on fragile absolute positioning.
- Match container widths, sidebars, content areas, card dimensions, grid columns, and scroll behaviour.
- Account for `box-sizing`, intrinsic content sizing, long text, and overflow.
- Do not use arbitrary fixed heights where the design expects content-driven sizing.
- Avoid accidental layout shifts, overlapping elements, horizontal scrolling, and clipped content.

### Components and assets

- Reuse existing project components where they already match the design and preserve behaviour.
- Create reusable student-specific components for repeated Figma patterns rather than duplicating large blocks of markup.
- Use the exact supplied icons and assets wherever possible. Match icon size, stroke/fill treatment, and alignment.
- Keep component APIs focused and avoid broad refactors.

### Responsive behaviour

- Match all supplied Figma viewport variants.
- Where no mobile/tablet frame exists, make a sensible responsive adaptation that preserves the design hierarchy and functionality; do not pretend an unprovided breakpoint is an exact Figma specification.
- Verify navigation, cards, tables, forms, and content at desktop, tablet, and mobile widths.
- Ensure content remains usable without unintended clipping or horizontal overflow.

---

## 5. Implementation workflow

Work in small, reviewable steps.

1. **Map:** map every target Figma frame to its student route and existing implementation.
2. **Baseline:** record current page behaviour and note existing issues before edits.
3. **Tokens:** define or align student UI typography, colours, spacing, radii, shadows, and layout tokens based on Figma.
4. **Shared patterns:** implement student-scoped reusable elements such as page shell, sidebar, header, cards, buttons, and form controls where required.
5. **Page implementation:** update one student page at a time, preserving its existing data and interactions.
6. **Missing layouts:** add visual sections that exist in Figma but are absent from the student UI. Connect them only to existing data and behaviour where applicable.
7. **States:** ensure existing loading, empty, error, disabled, and success states remain functional and visually coherent.
8. **Responsive pass:** implement and check the supplied viewport sizes, then verify sensible behaviour at intermediate widths.
9. **Visual verification:** compare browser screenshots against the corresponding Figma frames and correct discrepancies iteratively.
10. **Regression verification:** test the affected student flows and confirm unrelated roles/pages remain unchanged.

Do not make unrelated formatting or refactoring changes. Keep the diff limited to files needed for the student UI update.

---

## 6. Visual QA and acceptance criteria

A page is not complete merely because it renders without errors. Verify each target page against its matching Figma frame.

### Visual comparison checklist

- [ ] Correct page shell, navigation, header, and content hierarchy.
- [ ] Correct font family, font sizes, weights, line heights, and text spacing.
- [ ] Correct colours, backgrounds, borders, and semantic states.
- [ ] Correct container dimensions, widths, heights, padding, gaps, and alignment.
- [ ] Correct card, table, button, input, badge, and dialog dimensions and styling.
- [ ] Correct icons, logos, images, and asset sizing.
- [ ] Correct section order and all visible Figma sections are represented.
- [ ] No missing, duplicated, or unintentionally invented UI sections.
- [ ] No clipping, overlap, broken wrapping, or unintended horizontal scrolling.
- [ ] Supplied viewport variants have been checked.

### Functional regression checklist

- [ ] Student routes still resolve correctly.
- [ ] Existing API requests and payloads are unchanged.
- [ ] Existing data is still displayed from the same sources.
- [ ] Existing buttons, links, tabs, menus, forms, and actions still work.
- [ ] Search, filtering, sorting, pagination, and other existing interactions still work where present.
- [ ] Loading, empty, error, success, and permission states still work.
- [ ] Authentication and role-based access remain unchanged.
- [ ] Non-student pages and shared experiences outside the requested scope are unaffected.
- [ ] Relevant tests, linting, type checks, and production build pass, or any pre-existing failures are clearly reported.

Use browser screenshots at the same viewport dimensions as Figma whenever possible. Compare spacing, alignment, typography, dimensions, and colour systematically. Fix the largest visual mismatches first, then refine smaller details. Do not claim pixel-perfect completion without performing a visual comparison.

---

## 7. Code quality and project conventions

- Follow the repository's existing framework, naming conventions, folder structure, and styling conventions.
- Use the existing package manager and scripts. Do not change lockfiles or dependencies unless strictly necessary for the UI task; explain any necessary exception.
- Prefer semantic HTML and accessible controls.
- Preserve keyboard interaction, focus visibility, labels, accessible names, and appropriate ARIA semantics.
- Avoid unnecessary inline styles if the project uses a tokenised stylesheet or component styling system.
- Avoid broad global CSS selectors. Scope styles to student components or routes to prevent regressions.
- Do not add `!important`, arbitrary magic numbers, or absolute positioning as shortcuts when a stable layout solution exists.
- Do not suppress lint, TypeScript, or test errors to make the task appear complete.
- Remove temporary debugging code and unused imports introduced during implementation.

---

## 8. Handling uncertainty and conflicts

- If the Figma design conflicts with an existing functional requirement, preserve the existing functionality and report the visual/functional conflict.
- If a Figma frame is incomplete or an asset is missing, use the closest clearly established design pattern from the same Figma file and document the assumption.
- If an element's appearance is clear but its interaction is not, preserve the current interaction rather than inventing a new one.
- If the design shows content for which no existing API data is available, do not fabricate production data. Keep the UI compatible with available data and report the missing data requirement.
- If a change could affect non-student pages, isolate it or do not make it.
- Do not silently skip a Figma frame. List any frame that could not be implemented and explain why.

---

## 9. Final report

When implementation is complete, provide a concise report containing:

1. **Student pages updated:** route and page/component names.
2. **Figma coverage:** frames inspected and implemented; identify any omitted frames.
3. **Design system applied:** fonts, typography, colours, spacing, layout patterns, and assets reused.
4. **Behaviour preservation:** confirm that API contracts, business logic, routes, and existing interactions were not intentionally changed. Mention any unavoidable deviations explicitly.
5. **Validation performed:** tests, lint, type checks, build, responsive checks, and screenshot comparisons actually completed.
6. **Known gaps:** unresolved Figma ambiguities, unavailable assets/data, or visual differences still remaining.
7. **Files changed:** list the important files and briefly explain their purpose.

Never state that the result is an exact or pixel-perfect match unless every in-scope frame has been visually checked against Figma and the remaining differences are negligible.

---

## Definition of done

The task is complete only when:

- Every in-scope student Figma frame has been inspected and mapped to an application route.
- All applicable student dashboard and related-page layouts have been implemented to closely match Figma.
- Typography, colours, spacing, box model, assets, and component styling follow the supplied design.
- Existing APIs, contracts, business logic, routes, permissions, and interactions remain unchanged.
- Student pages work with real application data and preserve their original functionality.
- Responsive and regression checks have been performed and their results reported.
- Any remaining deviations or blockers are documented honestly.
