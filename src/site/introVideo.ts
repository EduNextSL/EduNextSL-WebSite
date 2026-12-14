// Same rules as the EduNext SL app (features/student/programmes/introVideo.ts).
/**
 * Turn a programme's introduction video link into something safe to play, or null.
 * Accepted: YouTube (watch, youtu.be, embed, shorts), Vimeo, and direct https .mp4/.webm files.
 * YouTube plays from the privacy-enhanced youtube-nocookie.com domain. Anything else
 * (other sites, http, javascript:, malformed ids) is refused.
 */

export type IntroVideo =
  | { kind: "embed"; provider: "YouTube" | "Vimeo"; src: string }
  | { kind: "file"; src: string };

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID = /^\d{6,12}$/;

export function introVideoFrom(url: string | undefined | null): IntroVideo | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password) return null;
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
  const parts = parsed.pathname.split("/").filter(Boolean);

  let youtubeId: string | null = null;
  if (host === "youtu.be") youtubeId = parts[0] ?? null;
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parts[0] === "watch") youtubeId = parsed.searchParams.get("v");
    else if (parts[0] === "embed" || parts[0] === "shorts") youtubeId = parts[1] ?? null;
  }
  if (youtubeId !== null) {
    return YOUTUBE_ID.test(youtubeId)
      ? { kind: "embed", provider: "YouTube", src: `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0` }
      : null;
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = parts.at(-1) ?? "";
    return VIMEO_ID.test(id) ? { kind: "embed", provider: "Vimeo", src: `https://player.vimeo.com/video/${id}?autoplay=1` } : null;
  }

  if (/\.(mp4|webm)$/i.test(parsed.pathname)) return { kind: "file", src: parsed.toString() };
  return null;
}
