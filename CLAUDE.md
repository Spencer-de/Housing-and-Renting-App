# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start dev server (Expo Go / web)
npm run dev

# Run on specific platforms
npm run ios
npm run android

# Build for web
npm run build:web

# Type checking (no emit)
npm run typecheck

# Lint
npm run lint
```

There is no test suite configured. `typecheck` is the primary correctness gate.

## Architecture

### Dual-role routing

The app has two completely separate tab navigators — one for renters, one for owners. The active navigator is selected in [app/index.tsx](app/index.tsx) based on the persisted `userType` value (`'renter' | 'owner' | null`).

```
app/index.tsx           → redirects based on userType
app/onboarding.tsx      → first-launch intro (4-screen carousel)
app/user-type-selection.tsx → sets userType, writes to AsyncStorage

app/(renter-tabs)/      → renter tab group (Home, Search, Bookings, Favorites, Profile)
app/(owner-tabs)/       → owner tab group (Home, Search, Upload, Listings, Profile)
app/profile/            → shared sub-screens for both roles (user, payments, settings, etc.)
app/property/           → property detail screen
app/data/Properties.ts  → all mock property data (single source of truth until Supabase is wired)
```

### Global state

`UserTypeContext` ([app/context/UserTypeContext.tsx](app/context/UserTypeContext.tsx)) is the only global context. It loads `userType` from AsyncStorage on mount (`isLoading: true` until resolved) and exposes `setUserType` which writes back to storage. The root layout ([app/_layout.tsx](app/_layout.tsx)) wraps everything in `UserTypeProvider`.

All other state is local to each screen (useState). There is no Redux, Zustand, or additional providers.

### Supabase

`@supabase/supabase-js` is in `package.json` but **has no client instantiation anywhere in the codebase**. All data is currently hardcoded in `app/data/Properties.ts`. When adding Supabase, create a `lib/supabase.ts` client file and add environment variables via a `.env` file (use `expo-constants` or a `.env` loader — do not hardcode keys).

### Responsive sizing

All dimensions use `react-native-responsive-screen`:
- `widthPercentageToDP` (aliased as `wp`)
- `heightPercentageToDP` (aliased as `hp`)

Do not use hardcoded pixel values. Follow the `wp`/`hp` pattern consistently.

### Colors

There is no shared constants file. Colors are currently inline:
- Renter theme: `#14B8A6` (teal)
- Owner theme: `#3B82F6` (blue)

When adding new screens, match the role-appropriate theme color.

### TypeScript

`tsconfig.json` enforces strict mode. Path alias `@/` maps to the project root. All component props must be typed with explicit interfaces.

### Known issues to be aware of

- `app/components/paynmentMethod.tsx` — filename has a typo (double `y`). Do not rename without updating all imports.
- Search/filter logic on both renter and owner search screens does not actually filter the mock data — it is UI-only.
- `app/profile/analytics.tsx`, `notifications.tsx`, and `support.tsx` are placeholder screens with no real functionality.
- `expo-camera` and `expo-mail-composer` are installed and declared in `app.json` plugins but are not yet used in screens.
