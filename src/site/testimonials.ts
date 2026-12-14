/**
 * Student testimonials shown on the home page.
 *
 * Only add testimonials that are genuine and that the student has agreed to publish.
 * While this list is empty the testimonials section is not shown at all.
 */
export type Testimonial = {
  quote: string;
  name: string;
  /** For example "BSc Nursing, University of Makeni". */
  detail: string;
  /** Optional photo the student has agreed to publish, e.g. "/testimonials/name.jpg". */
  photo?: string;
};

export const testimonials: Testimonial[] = [];
