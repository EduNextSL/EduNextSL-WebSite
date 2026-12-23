import { API_URL } from "./config";

/** Shapes returned by EduNext SL's public website API (`/api/v1/public/`). */
export type TutorRef = { id: string; name: string; subject: string };

export type CourseCard = {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  category: string;
  course_type: "standard" | "nano" | "masterclass" | "live_class";
  course_type_label: string;
  level: string;
  language: string;
  duration: string;
  price: string;
  currency: string;
  is_free: boolean;
  /** The lower price students pay today, without a code. */
  discount?: { price: string; percent: number; ends_at: string | null } | null;
  thumbnail_url: string | null;
  /** Public introduction video (YouTube, Vimeo or an .mp4/.webm file), if the course has one. */
  promo_video_url: string | null;
  tutor: TutorRef | null;
  /** The tutor credited by name only, when they have no public profile to link to. */
  tutor_name?: string;
  provider: string | null;
  rating: { average: number | null; count: number };
  lesson_count: number;
  /** Students with an active or completed enrolment (a count only). */
  student_count: number;
  /** Among the courses with the most students (the server decides; see catalogue/services.py). */
  bestseller: boolean;
  schedule: null | { date: string | null; format: string; host?: string; start_time?: string | null; end_time?: string | null; /** Live classes: students can join between these times. */ applications_open_at?: string | null; applications_close_at?: string | null };
};

export type CourseInstructor = TutorCard & {
  rating: { average: number | null; count: number };
  student_count: number;
};

export type CourseDetail = CourseCard & {
  /** Date (YYYY-MM-DD) the course was last changed. */
  updated_at: string;
  /** The tutor's public profile; null when no tutor is attached. */
  instructor: CourseInstructor | null;
  description: string;
  objectives: string[];
  requirements: string[];
  target_audience: string[];
  /** False when students who complete the course get no certificate. */
  has_certificate?: boolean;
  outline: { title: string; lessons: { title: string; type: string; type_label: string; starts_at?: string | null }[] }[];
};

/** What a student wrote about a course. `student` is a first name and last initial only. */
export type CourseReview = { id: string; student: string; rating: number; comment: string; date: string };
export type CourseReviewPage = Page<CourseReview> & {
  /** Every rating, with or without feedback. */
  summary: { average: number | null; count: number; distribution: Record<string, number> };
};

/** Feedback for the home page: a student's 4 or 5 star rating of a published course, in their words. */
export type StudentFeedback = CourseReview & { course: { id: string; title: string } };

/** A student's words an administrator added with their permission (Admin → Student Quotes). */
export type StudentStory = { id: string; quote: string; name: string; detail: string };

export type CourseFilters = {
  categories: { name: string; count: number }[];
  levels: string[];
  course_types: { value: string; label: string; count: number }[];
};

export type TutorCard = {
  id: string;
  name: string;
  /** The tutor's profile photo (a path on the API host), or null: initials are shown instead. */
  photo: string | null;
  subject: string;
  qualification: string;
  experience_years: number;
  bio: string;
  course_count: number;
};
export type TutorDetail = TutorCard & { courses: CourseCard[] };

export type OpportunityCard = {
  id: string;
  title: string;
  organisation: string;
  category: string;
  category_label: string;
  location: string;
  work_mode: string;
  work_mode_label: string;
  deadline: string;
  opening_date: string | null;
  featured: boolean;
  summary: string;
  /** Path of the public banner image on the API host (see `fileUrl`), or null. */
  banner_url: string | null;
  source: string;
  source_label: string;
  application_method: string;
  application_method_label: string;
};
export type OpportunityDetail = OpportunityCard & { description: string; requirements: string; eligibility: string };

export type PastPaperSummary = {
  total: number;
  first_year: number | null;
  latest_year: number | null;
  universities: { name: string; papers: number; courses: number; latest_year: number }[];
};

/** Blank when the administrator has not set it. */
export type ContactDetails = Record<"email" | "phone" | "location" | "facebook" | "linkedin" | "instagram" | "x", string>;

/** A published news article, as the News page lists it. */
export type NewsCard = { id: string; title: string; summary: string; category: string; cover: string | null; published_at: string };
export type NewsArticle = NewsCard & { body: string };

export type Figures = { courses: number; tutors: number; opportunities: number; past_papers: number };

export type Page<T> = { count: number; page: number; page_size: number; total_pages: number; results: T[] };

export class NotFoundError extends Error {}

type Params = Record<string, string | number | undefined>;

async function get<T>(path: string, params: Params = {}, signal?: AbortSignal): Promise<T> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  const response = await fetch(`${API_URL}${path}${text ? `?${text}` : ""}`, {
    signal,
    headers: { Accept: "application/json" },
    credentials: "omit",
  });
  if (response.status === 404) throw new NotFoundError("Not found");
  if (!response.ok) throw new Error(`EduNext SL is not answering right now (${response.status}).`);
  const body = (await response.json()) as { success: boolean; data: T };
  return body.data;
}

/** A message from the website chat, answered by the team by email or phone. */
export type WebsiteMessage = { name: string; email: string; phone: string; message: string };

/** Why a message was not sent, in words for the visitor. */
export class SendError extends Error {}

/** What lets this browser read its chat afterwards: kept on the visitor's device only. */
export type ChatKey = { id: string; key: string };

async function sendMessage(body: WebsiteMessage): Promise<{ reference: string | null; chat?: ChatKey | null }> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/messages/`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      credentials: "omit",
      body: JSON.stringify({ ...body, website: "" }),
    });
  } catch {
    throw new SendError("We could not reach EduNext SL. Check your connection and try again.");
  }
  const data = (await response.json().catch(() => null)) as
    | { data?: { reference: string | null; chat?: ChatKey | null }; message?: string; errors?: Record<string, string[]> }
    | null;
  if (response.ok && data?.data) return data.data;
  if (response.status === 503 && data?.message) throw new SendError(data.message);
  if (response.status === 429) throw new SendError("You have sent a lot of messages. Please try again in an hour.");
  if (response.status === 400 && data?.errors) {
    const first = Object.values(data.errors).flat()[0];
    if (first) throw new SendError(first);
  }
  throw new SendError("Your message was not sent. Please try again in a moment.");
}

/** One line of a website chat, as the server keeps it: the visitor's or the team's (with a first name). */
export type ChatLine = { id: string; from: "me" | "us"; text: string; name: string; at: string };

export type ChatThread = {
  reference: string;
  status: "pending" | "review" | "resolved" | "dismissed";
  status_label: string;
  /** The visitor ended it: nothing more can be written. */
  ended: boolean;
  can_write: boolean;
  /** After the chat ended, or once the team marked it resolved; once only. */
  can_give_feedback: boolean;
  feedback: { rating: number; comment: string; at: string } | null;
  /** Oldest first. */
  lines: ChatLine[];
};

/** The chat is gone (or its key no longer works): this browser should start a new one. */
export class ChatGone extends Error {}

async function chatCall(chat: ChatKey, path: string, body?: unknown, signal?: AbortSignal): Promise<ChatThread> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/messages/${id(chat.id)}/${path}`, {
      method: body === undefined ? "GET" : "POST",
      signal,
      headers: { Accept: "application/json", "Content-Type": "application/json", "X-Chat-Key": chat.key },
      credentials: "omit",
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new SendError("We could not reach EduNext SL. Check your connection and try again.");
  }
  if (response.status === 404) throw new ChatGone("This chat is no longer available.");
  const data = (await response.json().catch(() => null)) as
    | { data?: { chat: ChatThread }; message?: string; errors?: Record<string, string[]> }
    | null;
  if (response.ok && data?.data) return data.data.chat;
  if (response.status === 429) throw new SendError("You have sent a lot of messages. Please try again in an hour.");
  if (response.status === 400 && data?.errors) {
    const first = Object.values(data.errors).flat()[0];
    if (first) throw new SendError(first);
  }
  if (response.status === 409 && data?.message) throw new SendError(data.message);
  throw new SendError("That did not work. Please try again in a moment.");
}

const id = (value: string) => encodeURIComponent(value);

/** The visitor's side of a website chat, proved by its key. */
export const chatApi = {
  read: (chat: ChatKey, signal?: AbortSignal) => chatCall(chat, "", undefined, signal),
  write: (chat: ChatKey, message: string) => chatCall(chat, "", { message }),
  end: (chat: ChatKey) => chatCall(chat, "end/", {}),
  feedback: (chat: ChatKey, rating: number, comment: string) => chatCall(chat, "feedback/", { rating, comment }),
};

export const api = {
  figures: (signal?: AbortSignal) => get<Figures>("/figures/", {}, signal),
  team: async (signal?: AbortSignal) =>
    (await get<{ results: { id: string; name: string; role: string; photo: string | null; linkedin: string; facebook: string; x: string }[] }>("/team/", {}, signal)).results,
  feedback: (signal?: AbortSignal) => get<{ results: StudentFeedback[]; stories?: StudentStory[] }>("/feedback/", {}, signal),
  contact: (signal?: AbortSignal) => get<ContactDetails>("/contact/", {}, signal),
  courses: (params: Params, signal?: AbortSignal) => get<Page<CourseCard>>("/courses/", params, signal),
  reviews: (courseId: string, page = 1, signal?: AbortSignal) => get<CourseReviewPage>(`/courses/${id(courseId)}/reviews/`, { page, page_size: 5 }, signal),
  courseFilters: (signal?: AbortSignal) => get<CourseFilters>("/courses/filters/", {}, signal),
  course: async (courseId: string, signal?: AbortSignal) =>
    (await get<{ course: CourseDetail }>(`/courses/${id(courseId)}/`, {}, signal)).course,
  tutors: (params: Params, signal?: AbortSignal) => get<Page<TutorCard>>("/tutors/", params, signal),
  tutor: async (tutorId: string, signal?: AbortSignal) =>
    (await get<{ tutor: TutorDetail }>(`/tutors/${id(tutorId)}/`, {}, signal)).tutor,
  opportunities: (params: Params, signal?: AbortSignal) => get<Page<OpportunityCard>>("/opportunities/", params, signal),
  opportunityCategories: async (signal?: AbortSignal) =>
    (await get<{ categories: { value: string; label: string }[] }>("/opportunities/categories/", {}, signal)).categories,
  opportunity: async (opportunityId: string, signal?: AbortSignal) =>
    (await get<{ opportunity: OpportunityDetail }>(`/opportunities/${id(opportunityId)}/`, {}, signal)).opportunity,
  pastPapers: (signal?: AbortSignal) => get<PastPaperSummary>("/past-papers/summary/", {}, signal),
  news: (page: number, signal?: AbortSignal) => get<Page<NewsCard>>("/news/", { page, page_size: 12 }, signal),
  newsArticle: async (articleId: string, signal?: AbortSignal) =>
    (await get<{ article: NewsArticle }>(`/news/${id(articleId)}/`, {}, signal)).article,
  sendMessage,
};
