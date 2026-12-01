import { useEffect, useState } from "react";
import { WAITLIST_GOAL, WAITLIST_HEAD_START } from "../config";
import { useSignupCount } from "../lib/waitlistCount";

// Little sparks that drift up off the filled part of the bar. left is a % of the filled width.
const PARTICLES = [
  { left: 12, delay: 0, duration: 2.6 },
  { left: 34, delay: 1.1, duration: 3.1 },
  { left: 55, delay: 0.5, duration: 2.8 },
  { left: 73, delay: 1.8, duration: 3.3 },
  { left: 90, delay: 0.9, duration: 2.5 },
];

// "87/100" card under the hero button, styled like the site's other cards. Hidden until the count loads, and if it never does.
// Past the goal it shows the real number (e.g. 132/100) with the bar full.
export default function WaitlistProgress() {
  const signups = useSignupCount();
  // Starts empty and grows to its value, so the bar fills in when it appears.
  const [grown, setGrown] = useState(false);

  useEffect(() => {
    if (signups === null) return;
    const frame = requestAnimationFrame(() => setGrown(true));
    return () => cancelAnimationFrame(frame);
  }, [signups]);

  if (signups === null) return null;
  const shown = signups + WAITLIST_HEAD_START;
  const percent = Math.min(shown / WAITLIST_GOAL, 1) * 100;

  const toGo = WAITLIST_GOAL - shown;

  // The whole card links to the form, so it works as a second way in to the signup, not just a number to look at.
  return (
    <a
      href="#waitlist"
      className="waitlist-progress-in group mx-auto block w-full max-w-xs rounded-2xl border border-line bg-card px-4 pt-3.5 pb-3 text-left shadow-[0_12px_30px_-18px_rgba(28,27,25,0.3)] transition hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_16px_36px_-18px_rgba(47,158,107,0.45)]"
    >
      <div className="mb-2.5 flex items-baseline justify-between text-sm">
        <span id="waitlist-progress-label" className="flex items-center gap-2 font-medium text-ink">
          <span className="waitlist-live-dot h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          Waitlist
        </span>
        <span className="tabular-nums text-muted">
          <span className="font-semibold text-ink">{shown}</span>/{WAITLIST_GOAL}
        </span>
      </div>
      <div
        role="progressbar"
        aria-labelledby="waitlist-progress-label"
        aria-valuemin={0}
        aria-valuemax={WAITLIST_GOAL}
        aria-valuenow={Math.min(shown, WAITLIST_GOAL)}
        aria-valuetext={`${shown} of ${WAITLIST_GOAL}`}
        className="h-2 rounded-full bg-accent-soft"
      >
        <div
          className="waitlist-fill relative h-full rounded-full bg-accent transition-[width] duration-1000 ease-out motion-reduce:transition-none"
          style={{ width: grown ? `${percent}%` : "0%" }}
        >
          <div className="absolute inset-0 overflow-hidden rounded-full">
            <div className="waitlist-shimmer absolute inset-y-0 w-1/3" />
          </div>
          {PARTICLES.map((p) => (
            <span
              key={p.left}
              aria-hidden="true"
              className="waitlist-particle absolute top-1/2 h-1 w-1 rounded-full bg-accent"
              style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s` }}
            />
          ))}
          <span
            aria-hidden="true"
            className="waitlist-tip absolute top-1/2 right-0 h-3 w-3 rounded-full border-2 border-accent bg-white"
          />
        </div>
      </div>
      <p className="mt-2.5 flex items-center justify-between text-xs text-muted">
        <span>{toGo > 0 ? `${toGo} more to reach ${WAITLIST_GOAL}` : `Past ${WAITLIST_GOAL} and counting`}</span>
        <span className="font-medium text-accent transition group-hover:translate-x-0.5">
          Save my spot <span aria-hidden="true">→</span>
        </span>
      </p>
    </a>
  );
}
