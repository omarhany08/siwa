# Siwa

Siwa is an Expo React Native commerce app with Supabase integration, product browsing, cart and wishlist flows, checkout, account features, notifications, store location support, and web export support.

## Requirements

- Node.js
- npm
- Expo CLI through `npx expo`
- A Supabase project for backend features

## Setup

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Fill in the Supabase values in `.env`:

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_EAS_PROJECT_ID=
```

## Run

Start the Expo development server:

```bash
npm start
```

Run the web app:

```bash
npm run web
```

## Supabase

The repository includes SQL files for setting up and seeding the Supabase database:

- `supabase-schema.sql`
- `supabase-products-seed.sql`

## Notes

Local environment files, Expo output, build output, dependencies, and temporary browser profiles are ignored by Git.
