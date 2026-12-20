# CLAUDE.md

This is an Expo React Native app using Expo Router.

## Rules

- Always install new packages with `npx expo install`, never raw `npm install`.
- Never edit the `ios/` or `android/` folders directly.
- After every change, run `npx tsc --noEmit` and fix any errors before finishing.
- Keep changes small and focused on one screen or feature at a time.

## Folder structure

```
src/
  app/            Routes only. One group per tab, each with its own Stack:
                  (home)/index.tsx, (community)/community.tsx, (scan)/scan.tsx,
                  (stores)/stores.tsx, (profile)/profile.tsx
  components/     app-tabs.tsx (5 native tabs), screen.tsx, tab-stack.tsx,
                  themed-text/view, ui/ (card, pill, price-tag, post-card, ...)
  constants/      theme.ts: Colors (light/dark), Spacing, Radius
  data/           Mock data (stores, products, prices, posts, users, promotions)
  lib/            queries.ts (the ONLY way screens read data), format.ts
  types/          models.ts: shared data types
```

- Screens never import from `src/data` directly; they call `src/lib/queries.ts`. The backend swap later only changes `lib/`.
- Only Home uses `index.tsx`. Every other tab's root file is named after the tab, so each tab has its own URL.
- Mock data uses a fixed "today" (`MOCK_TODAY` in `src/data/prices.ts`) and 365 days of deterministic price history.

See also `AGENTS.md` for more project guidance.
