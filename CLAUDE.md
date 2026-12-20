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
                  themed-text/view, ui/ (card, pill, price-tag, post-card, ...),
                  screens/ (product, store, post, receipt screens shared by tabs)
  constants/      theme.ts: Colors (light/dark), Spacing, Radius
  data/           Mock data (stores, products, prices, posts, users, promotions)
  hooks/          use-queries.ts (read data in components), use-detail-links.ts
  lib/            queries.ts (the ONLY way screens read/write data), local-store.ts
                  (on-device data in AsyncStorage, used only by queries.ts), format.ts
  types/          models.ts: shared data types
```

- Screens never import from `src/data` directly; they call `src/lib/queries.ts`. The backend swap later only changes `lib/`.
- In components, read data through `const q = useQueries()` and call `q.someQuery()`, so screens re-render (and the React Compiler recomputes) when local data changes. Write functions (`createPost`, `submitReceipt`, ...) are imported from `@/lib/queries` directly.
- Every tab group has thin `product/[id]`, `store/[id]` and `post/[id]` routes that re-export a screen from `components/screens/`. Build links with `useDetailLinks()` so they stay in the current tab.
- Only Home uses `index.tsx`. Every other tab's root file is named after the tab, so each tab has its own URL.
- Mock data uses a fixed "today" (`MOCK_TODAY` in `src/data/prices.ts`) and 365 days of deterministic price history.

See also `AGENTS.md` for more project guidance.
