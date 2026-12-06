# GrowDollar — Mobile App Redesign Plan (Direction C: Hybrid)

Scope: the **iOS and Android app only**. No marketing website or landing page.
Web keeps compiling (react-native-web) but is not a design target.

## 1. Verified product mechanics (source of truth: code, not docs)

| Mechanic | Value | Where |
|---|---|---|
| Plant types | Sunflower, Rose, Tree, Cactus, Tulip, Cherry Blossom | `screens/PurchaseScreen.js` `PLANT_TYPES` |
| Growth stages | 11 (0 Seed … 10 Masterpiece) | `PlantDetailScreen.js`, `PlantCard.js`, … |
| Growth speed | 1 stage every 2 h → full growth at 20 h; driven **only by elapsed time** | `PlantContext.recomputeGrowth` |
| Health | water −2 %/h, sunlight −1.5 %/h, care −1 %/h, computed at display time | `PlantHealthMetrics.getDecayed` |
| Care action | +30 % to one metric (max 100), stores new value + timestamp | `PlantHealthMetrics.handlePress` → `updatePlantHealth` |
| Health ↔ growth | **No link.** Health does not change growth speed or impact | — |
| Impact | `carbon = base[type] × stage / 10`; `oxygen = carbon × 0.73`; `trees = carbon / 22` | `PlantContext.computeEnvironmentalImpact` |
| Payment | Simulated 1.5 s delay, no charge | `PurchaseScreen.handlePurchase` |
| AI Scan | Placeholder | `AiScanScreen.js` |

The redesign must not imply anything beyond this table (e.g. "watering speeds up growth").

## 2. Screen mapping

| Existing | New design | Route name (unchanged) |
|---|---|---|
| `HomeScreen` (2-col grid) | **Garden dashboard**: greeting, featured plant scene, stats (total / growing / grown / est. CO₂), "Needs care" strip, collection preview, Plant-a-seed action | `Home` (tab) |
| — (grid lived on Home) | **My Plants**: full collection with filter chips (All / Growing / Fully grown / Needs care) | `MyPlants` (new stack screen, existing data only) |
| `PlantDetailScreen` | **Growth experience**: full-bleed PlantScene, live progress ring + countdown, health rings with care actions + effects, timeline, impact, photos, location, delete | `PlantDetail` |
| `PurchaseScreen` | **Plant a seed**: large previews carousel, plant facts, location explanation, demo-payment summary, success / error states | `Purchase` |
| `ImpactScreen` | **Impact dashboard**: animated totals, per-type bar chart (SVG), per-plant list, "How we estimate" | `Impact` (tab) |
| `ProfileScreen` | Profile header, stats, theme (Light / Dark / System), account info, logout dialog | `Profile` (tab) |
| `AiScanScreen` | Honest premium "Coming soon" | `Scan` (tab) |
| `LoginScreen`, `SignUpScreen` | Nature backdrop, form card, inline validation, password visibility, loading, success ("check your email") | `Login`, `SignUp` |
| Tab bar (emoji) | Floating `BottomNavigation` with SVG icons + raised Scan button, safe-area aware | — |

## 3. Design system

* **Colours** (`theme/tokens.js`, `theme/colors.js`): Forest `#10291E`, Deep Green `#1D4932`, Lime `#B7E4A1`,
  Cream `#F2F0E6`, Sage `#DCE8D7`, White. Existing colour keys are kept so nothing breaks; new keys are added.
  Contrast rules: lime is never text on light surfaces (1.26:1); muted text `#4A6455` on cream = 5.66:1; lime on forest = 10.77:1.
* **Typography**: Fraunces (headings/expressive) + Inter (UI/data), loaded with `expo-font` (SDK 49 → 11.4.x).
  Font files are bundled locally (`assets/fonts`, SIL OFL) — no Google Fonts runtime package.
  Custom fonts use one family per weight (Android ignores `fontWeight` for custom families).
* **Tokens**: spacing (4-pt), radii, shadows, motion durations/springs, icon sizes.
* **Icons**: hand-authored SVG set via `react-native-svg` (no emoji in chrome; plant visuals are SVG too).

## 4. Plant visualization approach ("hybrid 3D")

Evaluated options:

| Option | Verdict |
|---|---|
| Real 3D (expo-gl + three / react-three-fiber) | Rejected: large bundle, GL context per scene, battery and low-end Android cost, more native risk on SDK 49. Not needed for the look. |
| Raster 3D renders (PNG/WebP per type × stage) | Rejected for now: 66+ assets to produce and ship; no source art exists. Can be swapped in later behind the same `PlantScene` API. |
| **Layered SVG with volumetric gradients + Reanimated depth** | **Chosen.** Radial/linear gradients give 3D shading, layered hills give depth, sway/parallax/particles via Reanimated. Zero new dependencies, scales to any density. |

`PlantScene` = sky (time-of-day gradient, cosmetic) → far/near hills → soil mound → per-type plant renderer → particles/effects.
Each type has its own silhouette (sunflower head, rose spiral, tree canopy, cactus ribs, tulip cup, cherry branches).
Stage drives size and features; stage 10 adds a golden aura. The plant's stored `color` tints the bloom.

## 5. Animation standards

* Reanimated 3 only for new work; transform/opacity only; loops paused for reduced motion.
* `useReducedMotion` (AccessibilityInfo) disables sway, particles and count-ups.
* Care effects: water → droplets + plant bounce + haptic; sun → warm glow; care → sparkles.
* Stage-up while viewing → leaf burst + haptic + toast. Number count-ups for stats.

## 6. Dependencies and risks

| Item | Decision |
|---|---|
| `expo-font` | Add (Expo SDK 49 package, pinned by `expo install`). Required for Fraunces/Inter. |
| Jest (`jest-expo@49`, `@testing-library/react-native`) | Add as **devDependencies** — repo has no tests; CLAUDE.md requires them. |
| `expo-blur`, `expo-gl`, three, chart libs | Not added. Glass = translucent fills; charts = SVG. |
| `transformOrigin` unavailable on RN 0.72 | Sway pivots use translate-rotate-translate. |
| Simulators unavailable in the cloud session | Verified via Metro native bundles (`expo export`) for iOS + Android, Jest, and phone-viewport visual checks; device QA checklist handed over. |

## 7. Implementation sequence

1. Design system: tokens, fonts, icons, UI components, Toast/ConfirmDialog, hooks, `utils/plantMath.js` (single source for growth/health/impact maths, unit-tested).
2. Navigation + Garden dashboard + My Plants + PlantCard.
3. PlantScene + Plant detail + care interactions.
4. Purchase, Impact, Profile, Auth, AI Scan.
5. Polish (reduced motion, a11y labels, touch targets ≥ 44 pt, small-screen checks).
6. Verification: Jest, native bundle export, visual review, manual QA checklist.

## 8. Bug fixes included (scoped, tested)

* `config/supabase.example.js` did not export `isSupabaseConfigured` → login never completed on a fresh setup.
* `Alert`-based confirmations did not work on web → replaced by in-app `ConfirmDialog`/`Toast`.
* Home header (logout, greeting) was hidden → greeting moved into the Garden screen.
* Home card progress bar did not update when the stage advanced.
* Sign-up with e-mail confirmation gave no feedback → explicit "check your email" state.
* Failed plant save was reported as success → plant is flagged `isLocalOnly` and the user is warned.
* Misleading copy ("Growth boosted", "healthy plants grow faster", "per year" projection) removed.
