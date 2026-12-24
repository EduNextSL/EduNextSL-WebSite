import { FileText } from "lucide-react";
import { Link } from "react-router-dom";

import LegalLayout, { SupportEmail, type LegalSection } from "./LegalLayout";

const sections: LegalSection[] = [
  {
    id: "about-these-terms",
    title: "About these terms",
    body: (
      <>
        <p>These Terms &amp; Conditions apply to the EduNext SL website and app: courses, live classes, certificates, opportunities, communities, trivia games and payments. They apply to visitors, students, tutors and companies.</p>
        <p>By using EduNext SL or creating an account, you agree to these terms. If you do not agree, please do not use it. Our <Link to="/privacy-policy">Privacy Policy</Link> explains how we handle your information.</p>
      </>
    ),
  },
  {
    id: "who-may-use",
    title: "Who may use EduNext SL",
    body: (
      <>
        <p>You may use EduNext SL for lawful learning, teaching, recruitment and personal purposes. If you are under the age of 18, please use it with the involvement of a parent, guardian or responsible adult, and ask them before you pay for anything.</p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: (
      <>
        <p>You agree not to misuse EduNext SL, interfere with its operation, attempt to access accounts or systems without authorization, upload harmful material, or use the service in a way that violates applicable laws or another person's rights.</p>
        <p>Unless a resource says otherwise, you may use materials for your own educational purposes. Do not republish, sell, or distribute materials in a way that infringes the rights of EduNext SL or their respective owners.</p>
      </>
    ),
  },
  {
    id: "accounts-and-security",
    title: "Accounts and security",
    body: (
      <>
        <p>When you have an account, you agree to:</p>
        <ul>
          <li>give true information about yourself, and keep it up to date;</li>
          <li>keep your password private, and not let anyone else use your account;</li>
          <li>send only genuine documents when you ask us to verify you or your company;</li>
          <li>tell us if you think someone has used your account without permission.</li>
        </ul>
        <p>Tutor and company accounts are checked by us before they are approved. We may suspend an account when reasonably necessary to protect people or the service, for example for false documents, cheating or abuse.</p>
        <p>Students can delete their account in the app, under Settings. See <Link to="/data-deletion">Data Deletion</Link> for how this works.</p>
      </>
    ),
  },
  {
    id: "courses-and-certificates",
    title: "Courses and certificates",
    body: (
      <>
        <p>Joining a course lets you use it for your own learning. Do not share your access, or copy, record, sell or republish lessons, videos, quizzes or live classes without permission.</p>
        <p>Live classes take place on outside services such as Zoom. Some accept applications only between set dates. Times can change, so check the course page.</p>
        <p>Do your own quizzes and assignments. A certificate shows that you completed a course on EduNext SL. It is not a degree or a government qualification, unless the course page clearly says so. We may cancel a certificate that was given by mistake or gained dishonestly.</p>
        <p>The learning assistant and practice quizzes use artificial intelligence and can make mistakes. Check important answers with your tutor or course materials.</p>
      </>
    ),
  },
  {
    id: "payments-and-refunds",
    title: "Payments and refunds",
    body: (
      <>
        <p>Some courses are free and others must be paid for. The price, with any discount, is shown before you pay. Online payments are made on the secure page of Monime, a payment service, and your course opens once the payment is confirmed.</p>
        <p>If you paid and the course did not open, do not pay again. Open My Payments in the app and choose Check again, or contact us with the payment reference.</p>
        <p><strong>Refunds:</strong> you can get a full refund of what you paid for a course if you ask within 7 days of paying and have completed less than 20% of the course. Email <SupportEmail /> with the payment reference. After a refund, your access to the course ends.</p>
        <p>Outside this rule, we do not normally give refunds, but contact us if something went wrong, such as paying twice or a course that did not open. Nothing here takes away any right to a refund that the law gives you.</p>
      </>
    ),
  },
  {
    id: "opportunities",
    title: "Jobs, internships and scholarships",
    body: (
      <>
        <p>Some opportunities are offered by companies or other organisations. They decide who is interviewed, chosen or given an offer. We do not promise that you will get a job, internship or scholarship.</p>
        <p>Give true information in your applications. Be careful with anyone who asks you to pay to get a job, and report it to us.</p>
      </>
    ),
  },
  {
    id: "communities",
    title: "Communities and what you post",
    body: (
      <>
        <p>You are responsible for what you post, send or upload. Do not post anything that is abusive, hateful, sexual, misleading or unlawful, that shares private information about someone else, or that you have no right to use.</p>
        <p>Moderators may hide or remove posts and limit who can take part. You keep ownership of what you post, and you allow us to show it on EduNext SL where you chose to share it. You can report a post that breaks these rules.</p>
      </>
    ),
  },
  {
    id: "trivia-games",
    title: "Trivia games and prizes",
    body: (
      <>
        <p>Play by yourself and stay on the game page. Leaving it once brings a warning, and leaving it again ends your game with the answers you have given.</p>
        <p>If a game has a prize, the amount is shown before you play. We send it to the Orange Money or Afrimoney number you gave, so check that the number is right. We may refuse a prize if there was cheating.</p>
      </>
    ),
  },
  {
    id: "tutors",
    title: "Tutors",
    body: (
      <>
        <p>You must have the right to use everything in your courses, including videos, pictures and documents. You keep ownership of your content, and you allow us to host it and show it to students while it is on EduNext SL, including students who have already joined.</p>
        <p>We review courses before they are published. EduNext SL keeps a commission from each course sale. The current rate and the lowest amount you can withdraw are shown on the Earnings page in the app. You can withdraw the money from a sale 7 days after it. A refunded sale does not count towards your earnings.</p>
      </>
    ),
  },
  {
    id: "companies",
    title: "Companies",
    body: (
      <>
        <p>Post only real opportunities, with correct details, that you are allowed to offer. Do not charge people to apply or be hired. Treat applicants fairly, and use their information only to consider their application.</p>
        <p>We review company opportunities before they are published, and may remove one that breaks these terms.</p>
      </>
    ),
  },
  {
    id: "educational-information",
    title: "Educational information and third-party resources",
    body: (
      <>
        <p>We aim to keep our educational information useful and current, but we do not guarantee that every resource, listing, examination detail, scholarship, or opportunity is complete, accurate, or available. Verify important information with the relevant school, examination body, or provider before relying on it.</p>
        <p>Links to third-party websites are provided for convenience. EduNext SL does not control and is not responsible for third-party content, services, or privacy practices.</p>
      </>
    ),
  },
  {
    id: "intellectual-property",
    title: "Intellectual property",
    body: <p>The EduNext SL name, branding, website design, and original content belong to EduNext SL or its licensors. Third-party materials remain the property of their respective owners. These terms do not transfer ownership or grant rights beyond the limited educational use described above.</p>,
  },
  {
    id: "availability-and-liability",
    title: "Availability and liability",
    body: (
      <>
        <p>We may update, pause, or remove parts of EduNext SL as we maintain and improve the service. To the extent permitted by applicable law, EduNext SL is provided on an “as is” and “as available” basis, without guarantees that it will always be uninterrupted or error-free.</p>
        <p>Nothing in these terms excludes liability that cannot lawfully be excluded. To the extent permitted by law, EduNext SL is not liable for indirect loss arising from your use of, or inability to use, EduNext SL.</p>
      </>
    ),
  },
  {
    id: "changes-and-contact",
    title: "Changes and contact",
    body: (
      <>
        <p>We may revise these terms when EduNext SL or applicable requirements change. Updated terms will be posted on this page. Continued use after an update means you accept the revised terms.</p>
        <p>For questions about these terms, contact us at <SupportEmail />.</p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalLayout
      icon={FileText}
      title="Terms and Conditions"
      updated="24 December 2026"
      intro={<p>These terms explain the rules for using the EduNext SL website and app. Please read them together with any notices shown alongside a specific resource or service.</p>}
      sections={sections}
    />
  );
}
