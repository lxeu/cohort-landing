// Everything you might want to change without touching the layout.

export const PROTOTYPE_URL = "https://calendarai-mini.vercel.app/";

// Set this to show "Get in touch" buttons (they open an email to this address). Leave empty to hide them.
export const CONTACT_EMAIL = "cohort.app.team@gmail.com";

// Drop a screen recording at public/demo.mp4 and set this to true to show it in the hero instead of the screenshot.
export const HAS_DEMO_VIDEO = true;

// CASL requires a mailing address wherever you ask for email consent and in every email you send.
// Use the club's address (e.g. a Students' Union mailbox), not a home address.
export const MAILING_ADDRESS = "University of Alberta, Edmonton, Alberta T6G 2R3, Canada";

// Waitlist progress box under the hero button: shows (real signups + WAITLIST_HEAD_START) out of WAITLIST_GOAL.
// Past the goal the bar stays full and the number keeps counting, e.g. 132/100.
// Needs supabase/waitlist_003_count.sql to have been run; until then the bar stays hidden.
export const WAITLIST_GOAL = 100;
export const WAITLIST_HEAD_START = 70;
