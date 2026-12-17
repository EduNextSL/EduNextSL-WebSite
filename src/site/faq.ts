export type Question = { q: string; a: string };

/** The home page's Frequently asked questions. */
export const faq = (phone: string): Question[] => [
  { q: "What is EduNext SL?", a: "EduNext SL is an online learning platform for students in Sierra Leone. It brings together courses, university past papers, verified tutors, and scholarships, internships and jobs in one free account." },
  { q: "How do I register?", a: "Choose Get Started at the top of this page and create your account with your email address. Registration is free." },
  { q: "How can I access courses?", a: "Browse the courses on this website, open one and choose Enrol now. After you sign in, your courses are under My Learning in the EduNext SL app. Free courses start straight away; the price of paid courses is shown before you enrol." },
  { q: "How do I access past papers?", a: "Past papers are for verified students. Sign in, verify your student details in the app, and you can open the papers for your university and programme." },
  { q: "How do I find scholarships and internships?", a: "Open Opportunities to see scholarships, internships and jobs that are open now. Choose an opportunity and Apply now to apply in the app with your profile." },
  { q: "How can I get support?", a: `Once you are signed in, open Help & Support in the app for guides and answers. You can also call us on ${phone}.` },
];

/** The chat's Articles: the same answers, and how to become a tutor. */
export const helpArticles = (phone: string): Question[] => [
  ...faq(phone),
  { q: "How do I become a tutor?", a: "Open Become a Tutor and choose Apply to teach. Create your tutor account, then add your subject, qualification and experience on your profile. Our team reviews your application, and once it is approved you can build your first course." },
];
