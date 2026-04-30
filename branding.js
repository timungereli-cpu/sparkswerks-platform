// ============================================================
//  BRANDING CONFIGURATION
//  Edit this file to customize the login portal appearance.
// ============================================================

const BRANDING = {
  // Company display name shown on the splash screen and login form
  companyName: "SparksWerks",

  // Tagline shown on the splash screen (set to "" to hide)
  tagline: "Empowering Your Workforce",

  // Path to your logo image file (e.g. "assets/logo.png")
  // Set to "" to show a text-only logo
  logoSrc: "",

  // Alt text for the logo image
  logoAlt: "Company Logo",

  // ── Colors ──────────────────────────────────────────────
  colors: {
    // Primary brand color (buttons, accents, splash background)
    primary: "#1a1a2e",

    // Secondary / gradient end color for the splash screen
    secondary: "#16213e",

    // Accent color (hover states, focus rings, submit button)
    accent: "#e94560",

    // Text color on the splash screen
    splashText: "#ffffff",

    // Login card background
    cardBackground: "#ffffff",

    // Page background behind the login card
    pageBackground: "#f0f2f5",

    // Input border color
    inputBorder: "#d1d5db",

    // Input focus border color (defaults to accent if empty)
    inputFocusBorder: "",
  },

  // ── Splash screen timing ─────────────────────────────────
  splash: {
    // How long the splash screen is visible before fading out (ms)
    displayDuration: 2500,

    // Duration of the fade-out animation (ms)
    fadeDuration: 600,
  },
};
