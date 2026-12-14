import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import { FaFacebookF, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";

import type { TeamMember } from "./team";

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("");

/** Where card `index` sits relative to the chosen one, wrapping round: 0 is the middle. */
function offsetOf(index: number, active: number, count: number) {
  let offset = (((index - active) % count) + count) % count;
  if (offset > count / 2) offset -= count;
  return offset;
}

const LINKS = [
  { key: "linkedin", label: "LinkedIn", icon: FaLinkedinIn },
  { key: "facebook", label: "Facebook", icon: FaFacebookF },
  { key: "x", label: "X", icon: FaXTwitter },
] as const;

/**
 * The team as a carousel: the chosen person in the middle, large and in full colour, the others
 * smaller under a light blue blur. Arrows, the side cards, the keyboard and a swipe move it.
 */
export default function TeamCarousel({ members }: { members: TeamMember[] }) {
  const count = members.length;
  const [active, setActive] = useState(0);
  const swipeStart = useRef<number | null>(null);
  const go = (step: number) => setActive((current) => (((current + step) % count) + count) % count);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
    if (event.key === "ArrowRight") { event.preventDefault(); go(1); }
  };
  const onPointerDown = (event: PointerEvent) => { swipeStart.current = event.clientX; };
  const onPointerUp = (event: PointerEvent) => {
    if (swipeStart.current === null) return;
    const moved = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(moved) > 40) go(moved < 0 ? 1 : -1);
  };

  const current = members[active];

  return (
    <div
      className={count === 2 ? "tc tc--pair" : "tc"}
      role="region"
      aria-roledescription="carousel"
      aria-label="EduNext SL team"
      onKeyDown={onKeyDown}
    >
      <div className="tc-stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        {members.map((member, index) => {
          const offset = offsetOf(index, active, count);
          const isActive = offset === 0;
          const hidden = Math.abs(offset) > 2;
          // Two people stand side by side, centred, in a fixed order; the chosen one is larger.
          const position = count === 2 ? index - 0.5 : offset;
          return (
            <article
              key={`${member.role}-${index}`}
              className={`tc-card${isActive ? " tc-card--active" : ""}`}
              style={{ "--offset": position, "--distance": Math.abs(offset) } as CSSProperties}
              data-hidden={hidden || undefined}
            >
              <button
                type="button"
                className="tc-photo"
                tabIndex={isActive || hidden ? -1 : 0}
                onClick={() => setActive(index)}
                aria-label={isActive ? `${member.name}, ${member.role}` : `Show ${member.name}, ${member.role}`}
                disabled={isActive}
              >
                {member.photo ? (
                  <img src={member.photo} alt="" loading="lazy" draggable={false} />
                ) : (
                  <span className="tc-placeholder" aria-hidden="true">
                    {member.sample ? <Users size={54} strokeWidth={1.5} /> : initials(member.name)}
                  </span>
                )}
                {member.sample && <span className="tc-sample">Sample</span>}
              </button>
              {isActive && (
                <div className="tc-links">
                  {LINKS.map(({ key, label, icon: Icon }) =>
                    member[key] ? (
                      <a
                        key={key}
                        href={member[key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${member.name} on ${label} (opens in a new tab)`}
                      >
                        <Icon aria-hidden="true" />
                      </a>
                    ) : null,
                  )}
                </div>
              )}
              <h3 className="tc-name">{member.name}</h3>
              <p className="tc-role">{member.role}</p>
            </article>
          );
        })}
      </div>

      <p className="tc-live" aria-live="polite">
        {current.name}, {current.role}. {active + 1} of {count}.
      </p>

      <div className="tc-controls">
        <div className="tc-progress" aria-hidden="true">
          <span style={{ width: `${((active + 1) / count) * 100}%` }} />
        </div>
        <button type="button" className="tc-arrow" onClick={() => go(-1)} aria-label="Previous team member">
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <button type="button" className="tc-arrow" onClick={() => go(1)} aria-label="Next team member">
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
