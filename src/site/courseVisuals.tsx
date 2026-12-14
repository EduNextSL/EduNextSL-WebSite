import { useEffect, useRef } from "react";
import { BookOpen, Play, Star, Video, VideoOff, X, Zap } from "lucide-react";


import type { CourseCard } from "./api";
import { introVideoFrom } from "./introVideo";

/** Look of a course without a picture, by kind (as in the EduNext SL app). */
const LOOK = {
  standard: { tone: "ws-look-standard", icon: BookOpen },
  nano: { tone: "ws-look-nano", icon: Zap },
  masterclass: { tone: "ws-look-masterclass", icon: Star },
  live_class: { tone: "ws-look-live", icon: Video },
} as const;

const lookOf = (course: CourseCard) => LOOK[course.course_type] ?? LOOK.standard;

/** Five stars, filled to the nearest half. Decorative: show the number beside it. */
export function Stars({ value, size = 15 }: { value: number; size?: number }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className="ud-stars" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className="ud-star">
          <Star size={size} />
          {rounded >= n - 0.5 && (
            <span className="ud-star-fill" style={{ width: rounded >= n ? "100%" : "50%" }}><Star size={size} fill="currentColor" /></span>
          )}
        </span>
      ))}
    </span>
  );
}

/** Small square picture for compact lists. Decorative. */
export function CourseThumb({ course }: { course: CourseCard }) {
  const { tone, icon: Icon } = lookOf(course);
  return (
    <div className={`ws-thumb ${course.thumbnail_url ? "" : tone}`} aria-hidden="true">
      {course.thumbnail_url ? <img src={course.thumbnail_url} alt="" loading="lazy" /> : <><span className="ws-bubble ws-bubble-a" /><Icon size={28} /></>}
    </div>
  );
}

/**
 * The course picture: the real thumbnail, or a brand-blue image by kind. Overlays: subject
 * (top left), play button (centre) and kind (bottom right). The play button opens the
 * introduction video.
 */
export function CourseMedia({ course, onPlay, className = "", caption }: { course: CourseCard; onPlay: () => void; className?: string; caption?: string }) {
  const { tone, icon: Icon } = lookOf(course);
  return (
    <div className={`ws-media ${className}`}>
      <div className={`ws-media-art ${course.thumbnail_url ? "" : tone}`} aria-hidden="true">
        {course.thumbnail_url ? (
          <img src={course.thumbnail_url} alt="" loading="lazy" />
        ) : (
          <>
            <span className="ws-bubble ws-bubble-a" />
            <span className="ws-bubble ws-bubble-b" />
            <Icon className="ws-media-icon" size={64} />
          </>
        )}
      </div>
      {caption && <span className="ws-media-caption" aria-hidden="true">{caption}</span>}
      {course.category && <span className="ws-media-subject">{course.category}</span>}
      {course.bestseller && <span className="ws-bestseller">Bestseller</span>}
      <span className="ws-media-kind">{course.course_type_label}</span>
      <button
        type="button"
        className="ws-play"
        aria-label={`Play introduction video: ${course.title}`}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onPlay();
        }}
      >
        <Play size={22} fill="currentColor" aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Introduction video in a native <dialog>: Escape or a click outside closes it. The player is
 * only mounted while open, so closing stops playback. Courses without a video say so.
 */
export function VideoDialog({ course, onClose }: { course: CourseCard | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (course && !dialog.open) dialog.showModal();
    if (!course && dialog.open) dialog.close();
  }, [course]);
  const video = course ? introVideoFrom(course.promo_video_url) : null;

  return (
    <dialog
      ref={ref}
      className="ws-dialog"
      aria-labelledby="video-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {course && (
        <div className="ws-dialog-inner">
          <div className="ws-dialog-head">
            <h2 id="video-title">{course.title}<span className="ws-sr">: introduction video</span></h2>
            <button type="button" onClick={onClose} aria-label="Close video" className="ws-dialog-close"><X size={22} aria-hidden="true" /></button>
          </div>
          <div className={`ws-player${video ? "" : " ws-player-empty"}`}>
            {video?.kind === "embed" && (
              <iframe
                src={video.src}
                title={`${course.title}: introduction video (${video.provider})`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            )}
            {video?.kind === "file" && (
              <video src={video.src} controls autoPlay playsInline>Your browser cannot play this video.</video>
            )}
            {!video && (
              <div className="ws-no-video">
                <span><VideoOff size={26} aria-hidden="true" /></span>
                <p className="ws-no-video-title">Introduction video not available yet</p>
                <p>This course does not have an introduction video yet. Open the course to see what you will learn.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
