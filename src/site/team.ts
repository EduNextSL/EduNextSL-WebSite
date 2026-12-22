import { api } from "./api";
import { fileUrl } from "./config";

/**
 * The EduNext SL team, shown in the "Our team" section of the home page and beside the chat.
 * Administrators add, order and hide people in the app (Admin → Our Team); while nobody is listed
 * the section is not shown.
 */
export type TeamMember = {
  name: string;
  role: string;
  /** Without one, the card shows the person's initials. */
  photo?: string;
  linkedin?: string;
  facebook?: string;
  x?: string;
  /** A placeholder for the design, never published. */
  sample?: boolean;
};

let loading: Promise<TeamMember[]> | null = null;

/** The team, loaded once per visit for every part of the page that shows it. */
export function loadTeam(): Promise<TeamMember[]> {
  loading ??= api.team().then(
    (rows) =>
      rows.map((row) => ({
        name: row.name,
        role: row.role,
        photo: fileUrl(row.photo) ?? undefined,
        linkedin: row.linkedin || undefined,
        facebook: row.facebook || undefined,
        x: row.x || undefined,
      })),
    (error: unknown) => {
      loading = null; // try again next time
      throw error;
    },
  );
  return loading;
}
