/**
 * The EduNext SL team, shown in the "Our team" section of the home page.
 *
 * Replace the sample entries with the real team: name, role, and optionally a photo (put the
 * file in `public/team/` and write "/team/file-name.jpg"; a portrait photo looks best) and links
 * to their LinkedIn, Facebook or X profiles.
 * Remove `sample: true` from each real entry.
 *
 * Sample entries are only shown while developing (`npm run dev`), with a "Sample" tag. A
 * production build leaves them out, so made-up people never reach the live website; while no real
 * entries exist, the section is not shown there at all.
 */
export type TeamMember = {
  name: string;
  role: string;
  /** e.g. "/team/fatmata-kamara.jpg". Without one, the card shows the person's initials. */
  photo?: string;
  linkedin?: string;
  facebook?: string;
  x?: string;
  /** A placeholder for the design, never published. */
  sample?: boolean;
};

const members: TeamMember[] = [
  {
    name: "Newton Tamba Sam",
    role: "Backend Developer",
    photo: "/team/newton-tamba-sam.jpg",
    linkedin: "https://www.linkedin.com/in/newton-tamba-sam-848a28275/",
  },
  {
    name: "Moriba Sahr Kondeh",
    role: "Frontend Developer",
    photo: "/team/moriba-sahr-kondeh.jpg",
    linkedin: "https://www.linkedin.com/in/moriba-sahr-kondeh-116369296/",
  },
];

export const team: TeamMember[] = members.filter((member) => !member.sample || import.meta.env.DEV);
