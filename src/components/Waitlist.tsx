import { useEffect, useRef, useState, type FormEvent } from "react";
import { CONTACT_EMAIL, MAILING_ADDRESS, WAITLIST_GOAL, WAITLIST_HEAD_START } from "../config";
import { supabase } from "../lib/supabase";

// Saved with every signup as proof of what the person agreed to (CASL), so it must match the checkbox label exactly.
const CONSENT_TEXT = "Email me when Cohort launches. Unsubscribe anytime.";

// CASL also requires saying who's asking and how to reach them. Saved with each signup, like the consent text.
const DISCLOSURE_TEXT = ["Cohort, a UAIS project", MAILING_ADDRESS, CONTACT_EMAIL].filter(Boolean).join(" · ");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Status = "idle" | "loading" | "success" | "error";

// Where the visitor came from, e.g. ?src=reddit on a shared link or ?src=campus on the QR code.
function getSource() {
  return new URLSearchParams(window.location.search).get("src")?.trim().slice(0, 50) || "website";
}

// Number of real signups, from the waitlist_count() database function. null if it can't be read (e.g. not set up yet).
async function fetchSignupCount() {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("waitlist_count");
  return error || typeof data !== "number" ? null : data;
}

// "82 / 100" bar above the form. Hidden until the count loads, and if it never does.
function WaitlistProgress({ signups }: { signups: number | null }) {
  if (signups === null) return null;
  const shown = Math.min(signups + WAITLIST_HEAD_START, WAITLIST_GOAL);
  const percent = (shown / WAITLIST_GOAL) * 100;

  return (
    <div className="mb-6 text-left">
      <div className="mb-2 flex items-baseline justify-between text-sm">
        <span id="waitlist-progress-label" className="font-medium text-white/80">
          Waitlist
        </span>
        <span className="tabular-nums text-white/60">
          <span className="font-medium text-white">{shown}</span> / {WAITLIST_GOAL}
        </span>
      </div>
      <div
        role="progressbar"
        aria-labelledby="waitlist-progress-label"
        aria-valuemin={0}
        aria-valuemax={WAITLIST_GOAL}
        aria-valuenow={shown}
        className="h-2 overflow-hidden rounded-full bg-white/15"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-700 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

// Email signup for the launch announcement. Styled for the dark closing card.
export default function Waitlist() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  // Set when they press the button without ticking the box; shows the checkbox in red until they tick it.
  const [consentMissing, setConsentMissing] = useState(false);
  const consentRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [signups, setSignups] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchSignupCount().then((n) => {
      if (!cancelled) setSignups(n);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase || status === "loading") return;
    if (!consent) {
      setConsentMissing(true);
      consentRef.current?.focus();
      return;
    }

    const cleaned = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(cleaned)) {
      setStatus("error");
      setError("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    const { error } = await supabase.from("waitlist").insert({
      email: cleaned,
      consent: true,
      consent_text: CONSENT_TEXT,
      disclosure_text: DISCLOSURE_TEXT,
      source: getSource(),
    });

    // 23505 = already on the list. Show the normal success message so the form doesn't reveal who has signed up.
    if (!error || error.code === "23505") {
      setStatus("success");
      // Re-read rather than add 1, so a repeat signup doesn't move the bar.
      fetchSignupCount().then((n) => n !== null && setSignups(n));
    } else {
      setStatus("error");
      setError("Something went wrong. Please try again.");
    }
  }

  let body;
  if (!supabase) {
    body = <p className="rounded-lg border border-white/25 px-5 py-3 text-center text-sm font-medium">Waitlist coming soon</p>;
  } else if (status === "success") {
    body = (
      <p role="status" className="flex items-center justify-center gap-2 rounded-lg bg-white/10 px-5 py-4 text-center font-medium">
        <span className="text-accent">✓</span>
        You're on the list! We'll email you when Cohort launches.
      </p>
    );
  } else {
    body = (
      <form onSubmit={handleSubmit} noValidate className="text-left">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="waitlist-email" className="sr-only">
            Email
          </label>
          <input
            id="waitlist-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="you@ualberta.ca"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={status === "error"}
            aria-describedby={status === "error" ? "waitlist-error" : undefined}
            className="min-w-0 flex-1 rounded-lg border border-white/25 bg-white/10 px-4 py-3 text-base text-white outline-none transition placeholder:text-white/40 focus:border-white/60 sm:text-sm"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-medium text-ink transition hover:bg-white/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
          >
            {status === "loading" ? "Joining…" : "Join the waitlist"}
          </button>
        </div>
        <label
          className={`mt-4 flex cursor-pointer items-start gap-3 text-sm transition-colors ${
            consentMissing ? "text-red-on-dark" : "text-white/80"
          }`}
        >
          <input
            ref={consentRef}
            type="checkbox"
            required
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (e.target.checked) setConsentMissing(false);
            }}
            aria-invalid={consentMissing}
            className={`mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded-sm accent-accent ${
              consentMissing ? "outline-2 outline-offset-2 outline-red-on-dark" : ""
            }`}
          />
          <span>{CONSENT_TEXT}</span>
        </label>
        {status === "error" && (
          <p id="waitlist-error" role="alert" className="mt-3 text-sm text-white">
            {error}
          </p>
        )}
      </form>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <WaitlistProgress signups={signups} />
      {body}
    </div>
  );
}

// Who's asking and how to reach them. Must stay in the same card as the form, so it's part of the consent request.
export function WaitlistSmallPrint() {
  return (
    <p className="mx-auto max-w-md text-center text-xs leading-relaxed text-white/50">
      Built by UofA students. We'll only email you about Cohort's launch.
      <br />
      {DISCLOSURE_TEXT} ·{" "}
      <a href="/privacy.html" className="underline underline-offset-2 hover:text-white">
        Privacy
      </a>
    </p>
  );
}
