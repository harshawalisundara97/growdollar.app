# GrowDollar

**A virtual garden for iOS and Android. Plant a seed, look after it, and watch it grow through eleven illustrated stages.**

GrowDollar is a mobile app built with Expo and React Native, with Supabase for accounts and data. Each plant grows in real time over about 20 hours, from a seed to a fully grown "Masterpiece". While it grows, you keep its water, sunlight and care levels up and follow its progress in an animated garden scene. You can also keep a photo journal for each plant and see an estimate of the environmental impact its real-world counterpart would have.

> **Project status:** the core garden experience works end to end: accounts, planting, growth, care, photos, location and impact estimates. Payment is a **demo checkout** that takes no money, and **AI Scan** is a placeholder screen. See [Current limitations](#current-limitations).

---

## Table of contents

- [Project overview](#project-overview)
- [Problem statement](#problem-statement)
- [Key features](#key-features)
- [Application workflow](#application-workflow)
- [How plants grow](#how-plants-grow)
- [Technology stack](#technology-stack)
- [Architecture overview](#architecture-overview)
- [Project structure](#project-structure)
- [Screenshots](#screenshots)
- [Installation and setup](#installation-and-setup)
- [Configuration](#configuration)
- [How to run](#how-to-run)
- [Testing](#testing)
- [Current limitations](#current-limitations)
- [Future improvements](#future-improvements)
- [License and credits](#license-and-credits)

---

## Project overview

GrowDollar turns the slow satisfaction of gardening into something you can carry on your phone. After you sign up, you pick one of six plant types and plant it. From then on the plant grows on its own, reaching a new stage every two hours, whether or not the app is open.

The app is designed to be **calm and honest**:

- Plants are drawn as layered vector art inside a small landscape whose sky follows the time of day (dawn, day, dusk, night).
- Care actions such as watering play short visual effects and give haptic feedback.
- Every environmental figure is labelled as an **estimate** for a virtual plant, with the formula shown in the app. The app does not claim that real trees are planted or that real carbon is offset.
- Features that aren't finished say so plainly. The checkout is labelled "demo", and AI Scan is labelled "Coming soon".

## Problem statement

Many people would like to grow something and think more about their environmental footprint, but they lack the space, time or confidence to keep real plants alive. Apps that try to fill this gap often rely on unclear impact claims or on game mechanics that punish users for missing a day.

GrowDollar offers:

- **Low-pressure engagement.** Growth depends only on time, so a plant never dies or stops growing because it was neglected. Care levels add a gentle reason to come back without punishing absence.
- **Visible progress.** Countdowns, a growth ring, a stage timeline and a photo journal make each plant's progress easy to follow.
- **Transparent impact.** Impact figures come from a simple, published formula and are always described as illustrative estimates.
- **Personal records.** Each plant keeps its planting date, an optional planting location and its own photo journal, all stored with the user's account.

## Key features

| Area | What it does |
| --- | --- |
| **Accounts** | Email and password sign-up and login through Supabase Auth, with inline form validation, friendly error messages and a "check your email" state when email confirmation is turned on. Sessions persist between app launches. |
| **Garden (Home)** | Greeting with the date, a featured plant scene, a stats row (plants, growing, fully grown, estimated CO₂), a "Needs attention" list and the newest plants. An empty garden shows a three-step introduction. Pull to refresh. |
| **Planting** | Choose from six plant types, preview each one as a seed, halfway grown or fully grown, and see its estimated full-grown impact. Planting goes through a clearly labelled demo checkout (shown as $1.00, nothing is charged). |
| **Planting location** | Optional. With permission, the app saves the device's location and a readable address when you plant, and later shows it on a map with a link to open Google Maps. You can switch this off before planting. |
| **Plant detail** | An animated scene, a growth ring with a countdown to the next stage, an 11-stage timeline, the care panel, impact estimates, the photo journal, the planting location and a delete action that asks for confirmation. |
| **Care** | Water, sunlight and care levels each drop over time. Each action adds 30% (capped at 100%), plays its own scene effect (falling drops, sun rays, sparkles) and triggers haptic feedback. A plant is flagged "Needs care" when any level drops below 50%. |
| **Photo journal** | Add photos from the camera or photo library. Each photo records the date and the plant's growth stage at the time, and opens full screen. |
| **My Plants** | The full collection, filtered by All, Growing, Fully grown and Needs care, with a count for each filter. |
| **Impact** | Estimated CO₂ absorbed, oxygen produced and "tree-years", broken down by plant type and by plant, with the method explained. |
| **Profile** | Account details (email, member since), a summary of your garden, a Light / Dark / System theme setting that is remembered between launches, and log out with confirmation. |
| **Accessibility** | Screen-reader labels on interactive elements, colour contrast checked against WCAG AA in tests, and decorative animation switched off when the system "Reduce motion" setting is on. |
| **AI Scan** | *Placeholder only.* A "Coming soon" screen describing a planned plant-identification feature. Nothing is scanned or uploaded. |

## Application workflow

```mermaid
flowchart LR
    A[Sign up / Log in] --> B[Garden]
    B --> C[Choose a seed]
    C --> D[Demo checkout<br/>+ optional location]
    D --> E[Plant detail]
    B --> E
    B --> F[My Plants]
    F --> E
    E --> G[Care: water, sunlight, care]
    E --> H[Add photos]
    B --> I[Impact]
    B --> J[Profile & theme]
```

1. **Create an account or log in.** If the Supabase project requires email confirmation, the app asks the user to confirm their email before logging in.
2. **Plant a seed.** From the Garden, tap **+** or **Plant a seed**, choose a plant type, decide whether to save the planting location, and complete the demo checkout.
3. **Watch it grow.** The plant advances one stage every two hours. The Garden and plant detail screens show countdowns, and the app shows a notice when a plant you are viewing reaches a new stage.
4. **Look after it.** The Garden lists plants whose levels have dropped below 50%. Open a plant and use the care panel to restore them.
5. **Record and review.** Add photos to the journal, check where the plant was planted, and follow the estimated impact of the whole garden on the Impact tab.
6. **Manage.** Filter the collection in My Plants, delete plants you no longer want, change the theme or log out from Profile.

The bottom navigation has four tabs: **Garden**, **Impact**, **Scan** and **Profile**.

## How plants grow

All of the rules below live in one file, [`utils/plantMath.js`](utils/plantMath.js), and are covered by unit tests.

**Plant types:** Sunflower, Rose, Tree, Cactus, Tulip and Cherry Blossom.

**Growth stages (11):** Seed → Sprout → Young Plant → Growing → Budding → Flowering → Maturing → Full Bloom → Mature → Fully Grown → Masterpiece.

- Each stage takes **2 hours**, so a plant reaches its final stage after **20 hours**.
- The stage is calculated from the time since planting, so plants keep growing while the app is closed and catch up the next time it opens.
- **Care levels do not affect growth or impact.** They only drive the health display and the "Needs care" flag.

**Care levels**

| Level | Drops by | Each action |
| --- | --- | --- |
| Water | 2% per hour | +30% (max 100%) |
| Sunlight | 1.5% per hour | +30% (max 100%) |
| Care | 1% per hour | +30% (max 100%) |

**Estimated impact** (illustrative figures for virtual plants, not measured offsets)

| Plant type | CO₂ figure per type (kg) |
| --- | --- |
| Tree | 2.5 |
| Cherry Blossom | 1.0 |
| Cactus | 0.2 |
| Rose | 0.15 |
| Sunflower, Tulip | 0.1 |

- CO₂ = type figure × current stage ÷ 10
- Oxygen = CO₂ × 0.73
- Tree-years = CO₂ ÷ 22 (roughly what one tree absorbs in a year)

## Technology stack

Every item below was checked against `package.json` and the source code.

| Layer | Technology | Used for |
| --- | --- | --- |
| Language | JavaScript (ES2020+, JSX) | All application code |
| Framework | [Expo](https://expo.dev/) SDK 49, React Native 0.72, React 18 | Cross-platform iOS and Android app |
| Navigation | React Navigation 6 (native stack, bottom tabs) | Auth and app stacks, the four main tabs |
| Backend | [Supabase](https://supabase.com/) (`@supabase/supabase-js` v2) | Authentication and a Postgres database |
| Database | PostgreSQL with Row Level Security | `profiles` and `plants` tables, each user sees only their own rows |
| State | React Context (`AuthContext`, `PlantContext`, `ThemeContext`) | App-wide state, no extra state library |
| Graphics | `react-native-svg`, `expo-linear-gradient` | Layered vector plants, skies and landscapes |
| Animation | `react-native-reanimated` 3 | Scene motion, care effects, transitions, progress rings |
| Device features | `expo-location`, `react-native-maps`, `expo-image-picker`, `expo-haptics` | Planting location and map, photo journal, haptic feedback |
| Storage | `@react-native-async-storage/async-storage` | Supabase session and theme preference on the device |
| Typography | `expo-font` with bundled Fraunces and Inter | Display and body fonts |
| Testing | Jest, `jest-expo`, React Native Testing Library | Unit, component and screen tests |
| CI | GitHub Actions | Tests and Android/iOS bundling on each push to `main` and each pull request |

> `expo-camera`, `i18next`, `react-i18next` and `expo-localization` are listed as dependencies but are **not used** by the app yet. See [Current limitations](#current-limitations).

## Architecture overview

GrowDollar is a client-side mobile app that talks directly to Supabase. There is no custom backend server: access control is enforced in the database through Row Level Security policies.

```mermaid
flowchart TB
    subgraph Device["Mobile app (Expo / React Native)"]
        UI["Screens & components"]
        TC["ThemeContext<br/>(light / dark / system)"]
        AC["AuthContext<br/>(session, profile)"]
        PC["PlantContext<br/>(plants, growth timer)"]
        PM["utils/plantMath.js<br/>(growth, health, impact rules)"]
        AS[("AsyncStorage")]
        UI --> TC & AC & PC
        PC --> PM
        UI --> PM
        TC --> AS
    end
    subgraph Supabase
        AUTH["Supabase Auth"]
        DB[("Postgres<br/>profiles, plants<br/>+ Row Level Security")]
    end
    AC <--> AUTH
    AC --> DB
    PC <--> DB
    AUTH -. "trigger creates profile row" .-> DB
```

**How the parts work together**

- **`App.js`** loads the fonts, then sets up the providers in this order: `SafeAreaProvider → ThemeProvider → AuthProvider → PlantProvider → ToastProvider → ConfirmDialogProvider → NavigationContainer`. It shows the **auth stack** (Login, Sign up) or the **app stack** (tabs, Purchase, Plant detail, My Plants), depending on whether a user is signed in.
- **`AuthContext`** restores the Supabase session from device storage, listens for sign-in and sign-out, and loads the user's row from the `profiles` table. A database trigger creates that row automatically at sign-up.
- **`PlantContext`** loads the signed-in user's plants, converts database rows (snake_case) into the app's plant objects (camelCase), and saves every change: planting, care, photos and deletion. Once a minute it recalculates growth stages and saves any that have advanced.
- **`utils/plantMath.js`** is the single source of truth for game rules. Health decay is calculated when a value is displayed: stored levels only change when the user performs a care action, so no background writes are needed.
- **Feedback** goes through in-app toasts and a confirmation dialog (`useToast()`, `useConfirm()`) instead of system alerts, so it looks the same on both platforms and in both themes.
- **Design system.** `theme/` defines colour, spacing, radius, typography and motion tokens for light and dark modes, and `components/ui/` builds reusable building blocks on top of them.

**Data model** (from [`supabase/schema.sql`](supabase/schema.sql))

| Table | Key columns | Notes |
| --- | --- | --- |
| `profiles` | `id` (auth user), `email`, `name`, `created_at` | Created by the `on_auth_user_created` trigger |
| `plants` | `id`, `user_id`, `type`, `color`, `name`, `purchased_at`, `growth_stage`, `growth_history`, `health_metrics`, `environmental_impact`, `location`, `photos`, `ai_insights`, timestamps | Flexible fields are stored as `jsonb`. `updated_at` is maintained by a trigger. |

## Project structure

```
.
├── App.js                    Entry point: fonts, providers, auth/app navigation
├── app.json                  Expo config: app name, icons, permissions, bundle IDs
├── navigation/
│   └── AppTabs.js            Bottom tabs: Garden, Impact, Scan, Profile
├── screens/                  One file per screen
│   ├── LoginScreen.js, SignUpScreen.js
│   ├── HomeScreen.js         Garden dashboard
│   ├── PurchaseScreen.js     Seed picker and demo checkout
│   ├── PlantDetailScreen.js  Plant scene, care, timeline, photos, map
│   ├── MyPlantsScreen.js     Filterable collection
│   ├── ImpactScreen.js       Estimated environmental impact
│   ├── ProfileScreen.js      Account, theme, log out
│   └── AiScanScreen.js       "Coming soon" placeholder
├── context/
│   ├── AuthContext.js        Supabase Auth and user profile
│   ├── PlantContext.js       Plant data, persistence, growth timer
│   └── ThemeContext.js       Light/dark/system preference
├── components/
│   ├── plants/               PlantArt (SVG plants), PlantScene, CareEffects
│   ├── garden/               GrowthProgress ring, health indicators
│   ├── ui/                   Design-system building blocks (Button, TextField, Chip, ...)
│   ├── feedback/             Toast and confirmation dialog providers
│   ├── navigation/           Custom floating bottom tab bar
│   ├── auth/                 Shared auth layout and error banner
│   ├── icons/Icon.js         SVG icon set
│   └── *.js                  Plant detail sections (care panel, timeline, impact, photos, map) and PlantCard
├── utils/
│   ├── plantMath.js          Growth, health, care and impact rules
│   ├── validation.js         Login and sign-up form validation
│   └── color.js              Colour helpers
├── hooks/                    useNow, useCountUp, useReducedMotion, useStyles
├── theme/                    Design tokens, light/dark colours, font loading
├── config/
│   └── supabase.example.js   Supabase client template (copy to supabase.js)
├── supabase/schema.sql       Tables, Row Level Security policies, triggers
├── locales/                  English, Sinhala and Tamil string files (not wired up yet)
├── assets/                   App icons, splash screen, bundled fonts
├── __tests__/                Jest test suites
├── test-utils/               Shared render helpers and test fixtures
├── docs/                     Mobile redesign plan
├── .github/workflows/ci.yml  Continuous integration
└── SUPABASE_SETUP.md         Step-by-step backend setup
```

## Screenshots

> Screenshots aren't in the repository yet. Replace these placeholders with real captures from a device or simulator.

| Garden | Plant detail | Choose a seed |
| --- | --- | --- |
| *Screenshot coming soon* | *Screenshot coming soon* | *Screenshot coming soon* |

| Impact | My Plants | Profile (dark mode) |
| --- | --- | --- |
| *Screenshot coming soon* | *Screenshot coming soon* | *Screenshot coming soon* |

## Installation and setup

### Prerequisites

- **Node.js 22 or newer.** This is required because the Supabase packages need Node's built-in WebSocket, and it's set in `package.json` under `engines`.
- **npm** (comes with Node.js).
- A free **[Supabase](https://supabase.com/) project**.
- To run on a device: the **Expo Go** app on your phone, or Xcode (iOS Simulator, macOS only) or Android Studio (Android Emulator).

### Steps

1. **Clone the repository and install dependencies**

   ```bash
   git clone https://github.com/harshawalisundara97/growdollar.app.git
   ```

   ```bash
   cd growdollar.app
   ```

   ```bash
   npm install
   ```

2. **Create the database.** In your Supabase project, open **SQL Editor** and run the whole of [`supabase/schema.sql`](supabase/schema.sql). It creates the `profiles` and `plants` tables, their Row Level Security policies and the triggers.

3. **Connect the app to Supabase.** Copy the config template:

   ```bash
   cp config/supabase.example.js config/supabase.js
   ```

   Then fill in your project's values as described in [Configuration](#configuration).

4. **(Optional) Email confirmation.** Supabase asks new users to confirm their email by default, and the app handles this. For quicker local testing you can turn it off under **Authentication → Providers → Email → Confirm email**.

[SUPABASE_SETUP.md](SUPABASE_SETUP.md) has a more detailed, step-by-step version of steps 2 to 4.

## Configuration

The app reads its backend settings from **`config/supabase.js`**, not from environment variables. This file is listed in `.gitignore` so your project's values are never committed.

| Setting | Where to find it | Notes |
| --- | --- | --- |
| `SUPABASE_URL` | Supabase Dashboard → Project Settings → API → **Project URL** | Required |
| `SUPABASE_ANON_KEY` | Supabase Dashboard → Project Settings → API → **anon / public** key | Required. Use the public anon key only. Never put the `service_role` key in the app. |

While these still hold the template's `YOUR_...` placeholder values, the app reports Supabase as **not configured** and makes no network requests. Sign-in will not work until real values are filled in.

**Device permissions** (declared in `app.json`)

| Permission | Why it's needed | Required? |
| --- | --- | --- |
| Location (while in use) | Saves where a seed was planted | Optional, can be switched off before planting |
| Camera | Takes photos for the plant journal | Only when adding a photo |
| Photo library | Picks photos for the plant journal | Only when adding a photo |

## How to run

Start the Expo development server:

```bash
npm start
```

Then scan the QR code with **Expo Go**, or press **i** (iOS Simulator) or **a** (Android Emulator) in the terminal.

To open a platform directly:

```bash
npm run ios
```

```bash
npm run android
```

**Note:** iOS and Android are the supported platforms. A web build (`npm run web`) is configured through `react-native-web`, but it isn't a design target and isn't checked in CI. Some native-only features, such as the map and haptics, are replaced or skipped on web.

## Testing

The project uses **Jest** with the `jest-expo` preset and **React Native Testing Library**.

```bash
npm test
```

| Suite | What it covers |
| --- | --- |
| `plantMath.test.js` | Growth stages, countdowns, health decay, care boost, impact formula, formatting, garden totals |
| `validation.test.js` | Login and sign-up form rules |
| `components.test.js` | Care panel, plant card, growth timeline, impact section, toasts and dialogs, bottom navigation |
| `screens.test.js` | Login, sign-up, purchase, plant detail, garden, collection, impact, profile and scan screens |
| `theme.test.js` | WCAG AA colour contrast, fonts and palette |
| `navigation.test.js` | Tab bar labels, selection state and navigation |
| `supabaseConfig.test.js` | The unconfigured template config behaves safely |
| `toolchain.test.js` | Node.js version agrees across `package.json`, CI and the lockfile |

Tests never reach a real backend: Jest maps `config/supabase` to the unconfigured example file, and `jest.setup.js` mocks native modules.

**Latest local run:** 8 test suites, 65 tests, all passing.

**Continuous integration:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to `main` and on every pull request. It installs dependencies with Node 22, runs the test suite, and bundles the app for Android and iOS with `expo export` to catch build errors.

## Current limitations

These are the parts of the app that are incomplete, simulated or limited, as found in the source code.

| Area | Current state |
| --- | --- |
| **Payments** | Simulated. Checkout waits 1.5 seconds and takes no payment. The $1.00 price is a display label only. |
| **AI Scan** | Placeholder screen only, with no camera or AI integration. The `aiInsights` field and `ai_insights` column exist but are never filled in. `expo-camera` is installed but not used. |
| **Translations** | English, Sinhala and Tamil string files exist in `locales/`, and `i18next` is installed, but the app doesn't load them. All visible text is hardcoded in English. |
| **Photo storage** | The database stores each photo's local file path on the device, not the image itself. Photos won't appear after reinstalling the app or on another device. |
| **Offline use** | There's no offline queue. If saving a new plant fails, it is kept for the current session only and marked with a warning. |
| **Account management** | There's no password reset, profile editing or account deletion in the app. Plants can't be renamed: names are generated automatically (for example "Rose #2"). |
| **Backend required** | A configured Supabase project is needed to sign in. There's no demo or guest mode. |
| **Notifications** | There are no push or local notifications for new growth stages or low care levels. |
| **Web** | Not a supported target. See [How to run](#how-to-run). |
| **Impact figures** | Illustrative estimates for virtual plants, not measured carbon offsets. The app says this wherever the figures appear. |

## Future improvements

*These are suggestions only. None of them is implemented.*

- **Real payments.** Replace the simulated step in `screens/PurchaseScreen.js` (`SIMULATED_PAYMENT_MS`) with a payment provider such as Stripe or native in-app purchases, and update the "demo checkout" wording.
- **Cloud photo storage.** Upload journal photos to Supabase Storage so they survive reinstalls and sync across devices.
- **AI plant scan.** Build the planned camera scan and store the results in the existing `ai_insights` column.
- **Translations.** Connect the existing `locales/` files with `i18next` and `expo-localization` so the app can run in Sinhala and Tamil.
- **Reminders.** Add local notifications when a plant reaches a new stage or needs care.
- **Account features.** Add password reset, profile editing, plant renaming and account deletion.
- **Tidy-up.** Remove dependencies that aren't used, or start using them, and remove the unused `components/PlantVisualization.js` wrapper.

## License and credits

- The bundled fonts, **Fraunces** and **Inter**, are used under the SIL Open Font License. The licence texts are in [`assets/fonts`](assets/fonts).
- No licence file is included for the application code itself.
