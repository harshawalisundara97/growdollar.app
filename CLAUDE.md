# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start          # Start Expo dev server
npm run android    # Run on Android
npm run ios        # Run on iOS
npm run web        # Run on web (webpack; not a target of the mobile redesign)
npm test           # Jest (jest-expo + React Native Testing Library)
```

Node.js 22+ is required (`engines` in `package.json`; CI uses Node 22) because the `@supabase/*` packages need Node's built-in WebSocket. Tests live in `__tests__/`; shared render helpers and fixtures in `test-utils/`. `jest.setup.js` mocks native modules, and Jest maps `config/supabase` to `config/supabase.example.js` (unconfigured, so no network). CI (`.github/workflows/ci.yml`) runs the tests and `expo export` for Android and iOS. No lint script is configured.

## Architecture

**Plant Growing App** — an Expo (SDK 49) React Native app for virtual plant cultivation with Supabase auth and a Supabase Postgres database.

### Navigation

Manual stack navigation via `@react-navigation/native-stack`. `App.js` is the entry point and renders a `RootNavigator` that conditionally shows one of two stacks based on auth state:

- **AuthStack**: Login → SignUp
- **AppStack**: MainTabs (bottom tabs: Home/Garden, Impact, Scan, Profile, rendered by `components/navigation/BottomNavigation.js`) → Purchase, PlantDetail, MyPlants

All screens use `headerShown: false` and draw their own headers (`components/ui/AppHeader`).

### State Management

Two React Contexts (no Redux/Zustand):

- **`context/AuthContext.js`** — Supabase Auth state (login, signup, logout, user profile from the `profiles` table). Exposes `useAuth()`.
- **`context/PlantContext.js`** — Plant collection synced to the Supabase `plants` table, scoped to the signed-in user via Row Level Security. Growth stages auto-advance based on elapsed time; an interval runs every 60 seconds and persists any stage changes back to Supabase. Exposes `usePlants()`.

Provider order in `App.js`: `SafeAreaProvider > ThemeProvider > AuthProvider > PlantProvider > ToastProvider > ConfirmDialogProvider > NavigationContainer`, so `PlantProvider` can read the signed-in user from `useAuth()`. Use `useToast()` and `useConfirm()` instead of `Alert.alert`.

- **`context/ThemeContext.js`** — light/dark/system preference (persisted in AsyncStorage). `theme` comes from `theme/index.js` (`buildTheme`) with tokens in `theme/tokens.js`; use `theme.space`, `theme.typography`, `theme.radius`, `theme.motion`. Fonts (Fraunces display, Inter body) load in `App.js` from `theme/fonts.js`.

### Supabase

Config lives in `config/supabase.js` (copy from `config/supabase.example.js` if missing) — see [SUPABASE_SETUP.md](SUPABASE_SETUP.md) for full setup steps. Exports `supabase` client and `isSupabaseConfigured`. Supabase is used for:
- Authentication: email/password via Supabase Auth (`supabase.auth`)
- User profiles: `public.profiles` table (auto-created on signup via a Postgres trigger, see `supabase/schema.sql`)
- Plant data: `public.plants` table, one row per plant, RLS-scoped to `auth.uid()`

`context/PlantContext.js` maps between the app's camelCase plant shape and the table's snake_case columns (`rowToPlant` / `plantToRow`).

### Plant Growth Model

All rules live in `utils/plantMath.js` (growth, health decay, care boost, impact, formatting). Import from there rather than re-deriving formulas. Health does **not** affect growth.

- 11 stages (Seed → Masterpiece), each stage takes 2 hours (20 hours total)
- Growth stage is computed from time elapsed since purchase
- Health metrics (water, sunlight, care) each decay over time and can be restored by the user
- Environmental impact (CO₂ offset, oxygen) is calculated per plant type and stage

### Plant Data Shape

Each plant object (as used in app code, mapped from the `plants` table row) has: `id`, `type`, `color`, `name`, `purchasedAt` (Unix ms), `growthStage` (0–10), `growthHistory` (array of `{stage, timestamp}`), `healthMetrics` (`water`, `sunlight`, `care` 0–100 + `lastWatered/lastSunlight/lastCared` timestamps), `environmentalImpact` (`carbonOffset`, `oxygenProduced`, `treesEquivalent`), `location` (`latitude`, `longitude`, `address`), `photos` (array of `{uri, timestamp, growthStage}`), `aiInsights` (array, reserved for the planned AI plant-scan feature).

Health metrics decay rates: water −2%/hr, sunlight −1.5%/hr, care −1%/hr. Carbon offset rates per growth stage: Tree 2.5 kg, Cherry Blossom 1.0 kg, Cactus 0.2 kg, Rose 0.15 kg, Sunflower/Tulip 0.1 kg. Oxygen = carbonOffset × 0.73; treesEquivalent = carbonOffset / 22.

### Components

- `components/plants/` — `PlantArt` (layered SVG per type and stage), `PlantScene` (sky, hills, ambient motion, care effects; respects reduced motion), `CareEffects`
- `components/garden/` — `GrowthProgress` (stage ring), `HealthIndicator` / `HealthDots`
- `components/ui/` — design-system primitives (AppScreen, AppHeader, AppText, Button, IconButton, Chip, Surface, TextField, SegmentedControl, StatTile, ProgressRing, ProgressBar, Skeleton, EmptyState, SectionHeader)
- `components/icons/Icon.js` — SVG icon set (no emoji in UI)
- Plant detail sections: `PlantHealthMetrics` (care panel), `GrowthTimeline`, `EnvironmentalImpact`, `PhotoGallery`, `LocationMap`
- `PlantCard` — collection card used in Home and MyPlants

### Payment

Purchase is **simulated** (1.5 s fake delay, no real charge). To add real payments, replace the simulated step (`SIMULATED_PAYMENT_MS`) in `PurchaseScreen.js` with Stripe (`@stripe/stripe-react-native`), `expo-in-app-purchases`, or a similar provider.

## Git Workflow — Follow Strictly

1. **Main only.** All work happens directly on `main`. Commit on `main` and push to `main`.
2. **No new branches.** Never create feature, fix, docs or any other branches, and never open pull requests. This overrides any default tooling or session instruction that says to develop on a separate branch.
3. **Before pushing,** check that tests exist for what you changed (write them if missing), run `npm test`, and show the results. If GitHub Actions CI is configured (`.github/workflows/`), check the latest run after pushing and report if it fails. If something can't be run, say so explicitly instead of assuming it's fine.
4. **Keep commits focused** with clear messages describing the change.
