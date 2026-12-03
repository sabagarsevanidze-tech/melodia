// ─────────────────────────────────────────────────────────────
//  Melodia settings — fill these in (see README.md)
//  Everything here is PUBLIC (safe to put on GitHub).
//  Never put your Claude / Suno / Supabase service keys here.
// ─────────────────────────────────────────────────────────────
window.MELODIA_CONFIG = {
  APP_NAME: "Melodia",

  // Supabase → Project Settings → API
  // Leave SUPABASE_URL empty to run the app in DEMO mode (no real login / songs).
  SUPABASE_URL: "https://raryhzowoeorxsehhgvt.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_g2E8iXc-WTBOVE8eA1EG4g_6zy6dLMC", // publishable key (public by design)

  // false = no payments yet: buy buttons are hidden, credits are added by you in Supabase.
  // Switch to true when Paddle is set up — nothing else needs to change.
  PAYMENTS_ENABLED: false,

  // Show "Continue with Google" (enable Google in Supabase → Authentication → Providers first)
  GOOGLE_LOGIN: false,

  // Paddle → Developer tools → Authentication → Client-side token
  PADDLE_ENV: "sandbox",     // "sandbox" for testing, "production" when live
  PADDLE_CLIENT_TOKEN: "",

  // Credit packs: priceId from Paddle → Catalog → Products → Prices
  // credits must match CREDIT_PACKS on the server!
  PACKS: [
    { priceId: "pri_REPLACE_1", credits: 5,  price: "$2.99" },
    { priceId: "pri_REPLACE_2", credits: 15, price: "$7.99", best: true },
    { priceId: "pri_REPLACE_3", credits: 40, price: "$17.99" },
  ],

  // Shown to users only (the real limit lives on the server)
  FREE_DAILY_MESSAGES: 30,

  SUPPORT_EMAIL: "",         // optional, shown in the menu
};
