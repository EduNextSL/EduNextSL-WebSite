/**
 * Where the website finds EduNext SL. Set these in Vercel (Project → Settings → Environment
 * Variables) or in a local `.env` file; see `.env.example`.
 *
 *  VITE_APP_URL   the EduNext SL app (sign in, register, enrol, apply)
 *  VITE_API_URL   the app's public website API
 */
const env = import.meta.env;
const trim = (value: string) => value.replace(/\/+$/, "");

export const APP_URL = trim(env.VITE_APP_URL || "https://app.edunextsl.com");

// In development the Vite server forwards /api to a local backend (see vite.config.js).
export const API_URL = trim(env.VITE_API_URL || (env.DEV ? "/api/v1/public" : `${APP_URL}/api/v1/public`));

/** A file path the API returns (such as "/api/v1/opportunities/<id>/banner/") as a URL on the API host. */
export const fileUrl = (path: string | null | undefined) =>
  path && path.startsWith("/") ? `${API_URL.replace(/\/api\/v1\/public$/, "")}${path}` : null;

export const appLink = {
  login: `${APP_URL}/login`,
  register: `${APP_URL}/register`,
  /** The sign-up page with the tutor application open. */
  tutorSignup: `${APP_URL}/register?type=tutor`,
  /** A course in the app, where students enrol. Visitors sign in first and are then brought to it. */
  course: (id: string) => `${APP_URL}/student/programs/${encodeURIComponent(id)}`,
  /** After signing in, students find courses under My Learning. */
  learning: `${APP_URL}/student/learning`,
  opportunity: (id: string) => `${APP_URL}/student/opportunities/${encodeURIComponent(id)}`,
  pastPapers: `${APP_URL}/student/past-papers`,
  /** The student Help Centre (needs signing in). */
  support: `${APP_URL}/student/support`,
};

export const CONTACT = {
  phone: "+232 76 589 691",
  phoneHref: "tel:+23276589691",
  location: "Freetown, Sierra Leone",
  /** Support address (the one the data deletion page has always used). VITE_CONTACT_EMAIL overrides it. */
  email: (env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || "edunextsl@gmail.com",
};

/**
 * Social media pages. Add a link once the page exists; a link left empty is not shown.
 * Set them in Vercel or `.env`: VITE_FACEBOOK_URL, VITE_LINKEDIN_URL, VITE_INSTAGRAM_URL, VITE_X_URL.
 */
export const SOCIAL = {
  facebook: (env.VITE_FACEBOOK_URL as string | undefined)?.trim() || "",
  linkedin: (env.VITE_LINKEDIN_URL as string | undefined)?.trim() || "",
  instagram: (env.VITE_INSTAGRAM_URL as string | undefined)?.trim() || "",
  x: (env.VITE_X_URL as string | undefined)?.trim() || "",
};
