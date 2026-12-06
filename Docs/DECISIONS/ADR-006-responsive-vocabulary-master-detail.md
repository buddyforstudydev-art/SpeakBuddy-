# ADR-006 — Responsive vocabulary master/detail layout

**Status:** ACCEPTED FOR CURRENT LEARNER MVP PRESENTATION  
**Date:** 6 December 2026  
**Scope:** Words tab across phones, tablets and expanded foldable windows  
**Authority:** Engineering decision delegated by the user; constrained to presentation of existing sample vocabulary content.

## Context

The Android UI now supports a phone bottom tab bar and tablet navigation rail. The Words experience is a searchable, read-only sample catalogue with a dedicated word detail route. A tablet should use its larger viewport for faster side-by-side browsing without introducing new content or persistence rules.

## Decision

- Below 1024dp, preserve the current list-to-word-detail phone navigation.
- At 1024dp and wider, render a master list and selected-word detail panel in the Words tab.
- Use the first filtered result as the initial selection; maintain selection while it remains in the filtered list; if it is filtered out, show the first remaining result.
- Expose selected state with both visual treatment and accessibility semantics.
- Keep the dedicated word-detail route available from the detail panel for consistent deep-link and focused reading behavior.
- Resolve the layout from live window width so resizing and fold/unfold re-evaluate the presentation.
- Keep the catalogue label and sample-only boundary visible. Do not add progress, pronunciation, mastery, due dates or spaced-review records.

## Consequences

- Tablet learners can browse without repeatedly navigating back and forth.
- The split-pane view is initially limited to Words; other pages do not imply a universal master/detail pattern.
- Physical split-screen/foldable, focus, TalkBack and large-font behavior remain deferred under AND-21d–AND-21e.

