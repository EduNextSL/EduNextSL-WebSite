import { ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

import LegalLayout, { SupportEmail, type LegalSection } from "./LegalLayout";

const sections: LegalSection[] = [
  {
    id: "information-we-handle",
    title: "Information we handle",
    body: (
      <>
        <p>What we hold depends on how you use EduNext SL.</p>
        <ul>
          <li><strong>Visitors:</strong> the details and message you give us in the contact form or chat.</li>
          <li><strong>Every account:</strong> your name, email address, password (stored scrambled, so we cannot read it) and the settings you choose.</li>
          <li><strong>Student profile:</strong> what you add, such as a phone number, photo, school, location, education, experience, skills, links, CV and other documents.</li>
          <li><strong>Student verification:</strong> your student ID number, which we store encrypted, your academic details and the documents you send as proof.</li>
          <li><strong>Learning:</strong> your courses, progress, assignments, quiz results, notes, ratings and certificates.</li>
          <li><strong>Jobs, internships and scholarships:</strong> your applications, cover letters, attachments, interviews and offers.</li>
          <li><strong>Communities, messages and support:</strong> what you post or send, and reports about it.</li>
          <li><strong>Payments:</strong> what you bought, the amount, date and payment reference. If you play a trivia game with a prize, the mobile money number you give us for it.</li>
          <li><strong>Tutors and companies:</strong> contact and professional or company details, the documents you send for approval, and tutors' payout details.</li>
          <li><strong>Security records:</strong> sign-ins and important account changes, with your internet (IP) address and browser type.</li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use-information",
    title: "How we use information",
    body: (
      <>
        <p>We use information to:</p>
        <ul>
          <li>run your account, courses, certificates, applications and payments;</li>
          <li>check student identities, tutors and companies;</li>
          <li>match new courses to your skills, interests and programme;</li>
          <li>send you notifications, emails and, if you ask for them, phone messages;</li>
          <li>answer your questions and requests for help;</li>
          <li>keep EduNext SL safe, look into reports and prevent misuse;</li>
          <li>understand how the platform is used and improve it.</li>
        </ul>
        <p>We do not sell personal information.</p>
      </>
    ),
  },
  {
    id: "phone-messages",
    title: "Phone messages",
    body: (
      <>
        <p>Students can choose to get short messages by SMS or WhatsApp about live classes, applications, interviews and offers. This is off unless you turn it on. We first send a code to your number to check that it is yours.</p>
        <p>To deliver a message we share your phone number and the text of the message with Ziph, a messaging service, and it passes through the phone network or WhatsApp. We keep a record that a message was sent, without its text or your number in that record.</p>
        <p>You can turn these messages off or remove your number at any time in the app: open Settings, then Notifications.</p>
      </>
    ),
  },
  {
    id: "who-can-see",
    title: "Who can see your information",
    body: (
      <ul>
        <li><strong>Other people on EduNext SL:</strong> you choose who can see your student profile in Settings. Your posts and comments are seen by people in that community.</li>
        <li><strong>Tutors:</strong> tutors see the students in their courses, with their work and results.</li>
        <li><strong>Companies you apply to:</strong> your name, email, phone number, career details, cover letter and the files you attach.</li>
        <li><strong>Other companies:</strong> only if you turn on the student directory. Your CV and contact details each have their own switch, and all of them start off.</li>
        <li><strong>Anyone with a certificate's code:</strong> can check it, and sees the name and course on it.</li>
        <li><strong>Everyone:</strong> a review you write about a course can appear on its page, without your full name.</li>
        <li><strong>Our team:</strong> administrators and moderators, for the work described in this policy.</li>
        <li><strong>Authorities:</strong> when the law requires it.</li>
      </ul>
    ),
  },
  {
    id: "service-providers",
    title: "Services we use",
    body: (
      <>
        <p>These companies handle information for us, or when you use the feature they provide:</p>
        <ul>
          <li><strong>Render, Neon and Vercel:</strong> run the app, its database and this website.</li>
          <li><strong>Cloudinary:</strong> stores photos, videos and documents.</li>
          <li><strong>Brevo:</strong> delivers our emails.</li>
          <li><strong>Ziph:</strong> delivers phone messages, for students who turn them on.</li>
          <li><strong>Monime:</strong> takes online payments on its own page. We do not receive your mobile money PIN or card details.</li>
          <li><strong>OpenAI:</strong> answers questions in the Learning Assistant and writes practice quizzes. It receives your question and course material, not your name or email, so please do not type personal details there.</li>
          <li><strong>Google and Facebook:</strong> only if you choose to sign in with them. They tell us your name and email address.</li>
          <li><strong>YouTube, Vimeo and Zoom:</strong> some lessons and live classes use them. They receive information directly from you when you play a video or join a class.</li>
        </ul>
        <p>This website loads fonts from Google, and coding lessons in the app load tools from jsDelivr. Both receive your internet address when that happens. These companies have their own privacy policies. Some store information outside Sierra Leone, including in the United States, where our app and database are hosted.</p>
        <p>We also link to other websites, such as schools and scholarship providers. Their own policies apply there.</p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and similar technologies",
    body: (
      <>
        <p>The app uses a cookie to keep you signed in. The app and website also save some choices in your browser, such as your language, and the website keeps your chat with us there for up to 7 days after you last used it. You can clear these in your browser, but you will be signed out.</p>
        <p>On this website we count visits and the pages viewed with Vercel Web Analytics, which uses no cookies and does not identify you. If you choose to sign in with Google or Facebook, they may use their own cookies.</p>
      </>
    ),
  },
  {
    id: "retention-and-security",
    title: "Retention and security",
    body: (
      <>
        <p>We keep information while your account is open and for as long as it is needed for the purposes in this policy, to meet legal requirements or to resolve a problem. After an account is deleted we keep payment records, certificates with your name on them, and security records. Copies in backups are removed when the backups expire.</p>
        <p>The documents you send for student verification are deleted 12 months after our decision. We keep them longer only when they are needed for a legal matter or an investigation.</p>
        <p>We protect information with encrypted connections, limits on who can see it, and optional two-step sign-in. No website or app can be guaranteed completely secure, so please use a strong password and keep it private.</p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children and young people",
    body: <p>EduNext SL supports students, including young people. If you are under 18, please use it with the involvement of a parent, guardian or responsible adult, and only add the personal details a feature needs. A parent or guardian who is concerned about a child's information can contact us to ask for it to be reviewed or deleted.</p>,
  },
  {
    id: "your-choices",
    title: "Your choices and requests",
    body: (
      <>
        <p>In the app you can correct your profile, choose who sees it, choose your notifications, and turn phone messages off. Students can delete their account in Settings. See <Link to="/data-deletion">Data deletion</Link> for what is removed and what is kept.</p>
        <p>You can also contact us to ask what information we hold about you, or to have it corrected or deleted. We may need to check your identity first.</p>
      </>
    ),
  },
  {
    id: "changes-and-contact",
    title: "Changes and contact",
    body: (
      <p>
        We may update this policy as EduNext SL changes. The latest version is always on this page with its date. For privacy questions or requests, contact us at <SupportEmail />.
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      icon={ShieldCheck}
      title="Privacy Policy"
      updated="24 December 2026"
      intro={<p>This policy explains what information EduNext SL handles, why, and the choices you have. It covers this website and the EduNext SL app for students, tutors, companies and moderators.</p>}
      sections={sections}
    />
  );
}
