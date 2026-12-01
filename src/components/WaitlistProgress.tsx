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

// Black "82/100" box under the hero button. Hidden until the count loads, and if it never does.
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

  return (
    <div className="waitlist-progress-in mx-auto w-full max-w-sm rounded-2xl bg-ink px-5 py-4 text-left text-white shadow-lg shadow-ink/15">
      <div className="mb-3 flex items-baseline justify-between text-sm">
        <span id="waitlist-progress-label" className="flex items-center gap-2 font-medium text-white/80">
          <span className="waitlist-live-dot h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          Waitlist
        </span>
        <span className="tabular-nums text-white/60">
          <span className="font-semibold text-white">{shown}</span>/{WAITLIST_GOAL}
        </span>
      </div>
      <div
        role="progressbar"
        aria-labelledby="waitlist-progress-label"
        aria-valuemin={0}
        aria-valuemax={WAITLIST_GOAL}
        aria-valuenow={Math.min(shown, WAITLIST_GOAL)}
        aria-valuetext={`${shown} of ${WAITLIST_GOAL}`}
        className="h-2.5 rounded-full bg-white/10"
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
          <span aria-hidden="true" className="waitlist-tip absolute top-1/2 right-0 h-2.5 w-2.5 rounded-full bg-white" />
        </div>
      </div>
    </div>
  );
}
