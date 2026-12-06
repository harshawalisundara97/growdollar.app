# GrowDollar 🌱

An Expo (React Native) app for iOS and Android where you plant virtual seeds, care for them and watch them grow through 11 stages. Accounts and plants are stored in Supabase.

## Features

- **Garden dashboard**: a featured plant scene, garden stats, plants that need attention and your newest plants.
- **My Plants**: the full collection, filtered by All, Growing, Fully grown and Needs care.
- **Plant detail**: an animated nature scene that changes with the time of day, a growth ring and countdown, a stage timeline, care actions, estimated impact, a photo journal and the planting location.
- **Care**: water, sunlight and care each add 30% (up to 100%). Levels drop over time. Each action plays its own scene effect and haptic.
- **Purchase**: preview each seed at different stages, then plant it through a clearly labelled **demo checkout**. No payment is taken.
- **Impact**: estimated CO₂ and oxygen totals, broken down by plant type and by plant, with the formula explained.
- **Profile**: Light, Dark or System theme, account details and log out.
- **AI Scan**: a placeholder screen. The feature is not built yet and says so.

The plant visuals are layered SVG with gradients and Reanimated motion, with no 3D engine. Decorative motion is turned off when the system "Reduce motion" setting is on.

## Plant types and growth

Six types: Sunflower, Rose, Tree, Cactus, Tulip and Cherry Blossom.

There are 11 stages: Seed → Sprout → Young Plant → Growing → Budding → Flowering → Maturing → Full Bloom → Mature → Fully Grown → Masterpiece. Each stage takes 2 hours, so a plant is fully grown after 20 hours. **Growth depends only on time since purchase.** Care levels do not change growth speed.

## Care levels

| Metric   | Drops by | Each action |
| -------- | -------- | ----------- |
| Water    | 2% / h   | +30%        |
| Sunlight | 1.5% / h | +30%        |
| Care     | 1% / h   | +30%        |

A plant shows as "Needs care" when any level is below 50%.

## Estimated impact

These are illustrative in-game estimates for virtual plants. They are not measured offsets, and no real trees are planted.

- CO₂ = type figure × stage ÷ 10. The type figures are Tree 2.5, Cherry Blossom 1.0, Cactus 0.2, Rose 0.15, and Sunflower and Tulip 0.1 kg each.
- Oxygen = CO₂ × 0.73
- Tree-years = CO₂ ÷ 22 kg, roughly what one tree absorbs in a year.

## Getting started

Requires Node.js 22 or newer (the Supabase client needs Node's built-in WebSocket).

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Set up Supabase (see [SUPABASE_SETUP.md](SUPABASE_SETUP.md)). Copy the config template, then fill in your project URL and anon key:

   ```bash
   cp config/supabase.example.js config/supabase.js
   ```

   `config/supabase.js` is gitignored and must not be committed.

3. Start the app:

   ```bash
   npm start
   ```

   Run `npm run ios` or `npm run android` to open it on a simulator or device.

## Tests

Tests use Jest with `jest-expo` and React Native Testing Library. They cover the plant rules, form validation, theme contrast, components and screens.

```bash
npm test
```

GitHub Actions (`.github/workflows/ci.yml`) runs the tests and bundles the Android and iOS JavaScript on every pull request.

## Payments

Purchases are **simulated**: a 1.5-second delay, with no charge. To add real payments, replace the simulated step in `screens/PurchaseScreen.js` with a provider such as Stripe (`@stripe/stripe-react-native`) or native in-app purchases, and update the "demo checkout" copy.

## Project structure

```
App.js                  Providers, fonts and navigation (auth stack / app stack)
navigation/AppTabs.js   Bottom tabs: Garden, Impact, Scan, Profile
context/                AuthContext (Supabase auth), PlantContext (plants table), ThemeContext
screens/                Home, MyPlants, PlantDetail, Purchase, Impact, Profile, AiScan, Login, SignUp
components/
  plants/               PlantArt (SVG plants), PlantScene (animated scene), CareEffects
  garden/               GrowthProgress, HealthIndicator
  ui/                   AppScreen, AppHeader, Button, Chip, TextField, StatTile, ProgressRing, ...
  feedback/             Toast and confirmation dialog providers
  navigation/           Floating bottom navigation bar
  auth/                 Shared auth layout and form error banner
theme/                  Design tokens, light/dark colours, fonts
utils/plantMath.js      Growth, care and impact rules (single source of truth)
utils/validation.js     Login and sign-up validation
__tests__/              Jest tests
docs/                   Redesign plan
```

Fonts: Fraunces and Inter, bundled in `assets/fonts` under the SIL Open Font License.

## Permissions

- **Location** (optional): to save where a seed was planted. You can turn it off before planting.
- **Camera / Photo library**: to add photos to a plant's journal.
