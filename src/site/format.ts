import type { CourseCard } from "./api";

const money = (amount: string, currency: string) => {
  const value = Number(amount);
  return `${currency === "SLE" ? "Le" : currency} ${value.toLocaleString("en-GB", { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
};

export const priceLabel = (course: Pick<CourseCard, "is_free" | "price" | "currency">) =>
  course.is_free ? "Free" : money(course.price, course.currency);

/** What the course costs with the discount running today, or null without one. */
export const offerLabel = (course: Pick<CourseCard, "discount" | "currency">) =>
  course.discount ? (Number(course.discount.price) === 0 ? "Free" : money(course.discount.price, course.currency)) : null;

/** "23 hours left at this price!" in the last 30 days of a discount; null before that, without an end, or after it. */
export function timeLeft(endsAt: string | null | undefined, now = Date.now()) {
  const minutes = Math.ceil((Date.parse(endsAt ?? "") - now) / 60_000);
  if (!(minutes > 0) || minutes > 30 * 24 * 60) return null;
  const [count, unit] = minutes < 60 ? [minutes, "minute"] : minutes < 48 * 60 ? [Math.floor(minutes / 60), "hour"] : [Math.floor(minutes / 1440), "day"];
  return `${count} ${unit}${count === 1 ? "" : "s"} left at this price!`;
}

export const dateLabel = (value: string | null | undefined) =>
  value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

/** A moment the API gives with its time (such as when news was published), as a date. */
export const publishedLabel = (value: string | null | undefined) =>
  value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

/** When a lesson is held: "Thu 31 January 2030 at 10:00 GMT". Sierra Leone keeps GMT all year. */
export const lessonStart = (value: string) => {
  const at = new Date(value);
  const day = at.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return `${day.replace(",", "")} at ${at.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })} GMT`;
};

/** Whether students can join a live class now. Courses without these times are always open. */
export function applicationState(course: Pick<CourseCard, "schedule">, now = Date.now()): "soon" | "open" | "closed" {
  const { applications_open_at: opens, applications_close_at: closes } = course.schedule ?? {};
  if (closes && now >= Date.parse(closes)) return "closed";
  if (opens && now < Date.parse(opens)) return "soon";
  return "open";
}

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]!.toUpperCase()).join("");

// --- Opportunity dates (worded as in the EduNext SL app) ---

const DAY = 24 * 60 * 60 * 1000;
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** A YYYY-MM-DD calendar date at UTC midnight, or null. */
function utcDay(value: string | null | undefined) {
  const match = value ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null;
  return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
}

/** "25 Dec 2026"; calendar dates never shift a day across time zones. */
export const calendarDate = (value: string | null | undefined) => {
  const time = utcDay(value);
  return time === null ? "" : shortDate.format(new Date(time));
};

/** The deadline as the app words it: "Closes today", "Closes in 3 days" (soon), "Closes on …". */
export function deadlineInfo(deadline: string) {
  const date = calendarDate(deadline);
  const time = utcDay(deadline);
  if (time === null) return { date, text: "Deadline not stated", soon: false };
  const now = new Date();
  const days = Math.round((time - Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())) / DAY);
  if (days < 0) return { date, text: `Closed on ${date}`, soon: false };
  if (days === 0) return { date, text: "Closes today", soon: true };
  if (days === 1) return { date, text: "Closes tomorrow", soon: true };
  if (days <= 7) return { date, text: `Closes in ${days} days`, soon: true };
  return { date, text: `Closes on ${date}`, soon: false };
}

/** "12 students enrolled" */
export const enrolledLabel = (count: number) =>
  `${count.toLocaleString("en-GB")} ${count === 1 ? "student" : "students"} enrolled`;
