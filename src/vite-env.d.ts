/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FORMSPREE_FORM_ID?: string;
  /** Production site origin, no trailing slash (e.g. https://itqandetailing.co.uk) */
  readonly VITE_SITE_URL?: string;
  /** Comma-separated social profile URLs for JSON-LD sameAs (optional) */
  readonly VITE_SOCIAL_PROFILES?: string;
  /** Cal.com base URL for post-deposit embed (e.g. https://cal.com/your-username) */
  readonly VITE_CAL_BASE?: string;
  /** Cal.com username (default itqan) — links become https://cal.com/{username}/basic-valet etc. */
  readonly VITE_CAL_USERNAME?: string;
  /** Optional full URL overrides per package */
  readonly VITE_CAL_URL_BASIC?: string;
  readonly VITE_CAL_URL_FULL?: string;
  readonly VITE_CAL_URL_PREMIUM?: string;
  readonly VITE_CAL_URL_CERAMIC?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
