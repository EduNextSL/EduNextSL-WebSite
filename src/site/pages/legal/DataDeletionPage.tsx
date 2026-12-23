import { Database, Mail, Trash2, UserX } from "lucide-react";
import { Link } from "react-router-dom";

import { useContact } from "../../contact";
import LegalLayout, { SupportEmail, type LegalSection } from "./LegalLayout";

const subject = encodeURIComponent("EduNext SL Account Deletion Request");

function RequestButton() {
  const { email } = useContact();
  return (
    <a className="lp-btn lg-request" href={`mailto:${email}?subject=${subject}`}>
      <Mail size={18} aria-hidden="true" /> Request account deletion
    </a>
  );
}

const steps = [
  { title: "Send a request", text: "Email us using the email address associated with your EduNext SL account." },
  { title: "Verify your identity", text: "We may ask for reasonable information to verify that you own the account." },
  { title: "Request processing", text: "Our team will review your request and process eligible account and data deletion." },
];

const sections: LegalSection[] = [
  {
    id: "how-to-request",
    title: "How to request account deletion",
    body: (
      <>
        <p>Students can delete their own account in the app: sign in, open Settings, then Privacy &amp; Security, and choose Delete my account. It happens at once.</p>
        <p>If you cannot sign in, or you have another kind of account, ask our support team through the email address below.</p>
        <ol className="lg-steps">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="lg-step-n" aria-hidden="true">{index + 1}</span>
              <div><h3>{step.title}</h3><p>{step.text}</p></div>
            </li>
          ))}
        </ol>
        <RequestButton />
      </>
    ),
  },
  {
    id: "what-happens",
    title: "What happens to your data?",
    body: (
      <div className="lg-split">
        <div className="lg-note">
          <span aria-hidden="true"><Trash2 size={20} /></span>
          <p>When you delete your account, or once your request is verified and approved, we will delete or anonymize personal information associated with your account, subject to applicable legal and administrative retention requirements.</p>
        </div>
        <div className="lg-note">
          <span aria-hidden="true"><Database size={20} /></span>
          <div>
            <h3>Data that may be retained</h3>
            <p>We keep payment records, and certificates you earned with your name on them, so that they can still be checked. Certain other records may need to be retained where required by law, for legitimate security purposes, or to resolve outstanding obligations. Such data will only be retained as permitted by applicable requirements.</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "assistance",
    title: "Need assistance?",
    body: (
      <p>
        If you have questions about your personal information or the deletion process, contact our support team at <SupportEmail />. For more information, read our <Link to="/privacy-policy">Privacy Policy</Link>.
      </p>
    ),
  },
];

export default function DataDeletionPage() {
  return (
    <LegalLayout
      icon={UserX}
      title="Data deletion"
      intro={<p>At EduNext SL, we respect your privacy and your right to control your personal information. You can request the deletion of your account and associated personal data by following the instructions below.</p>}
      sections={sections}
    />
  );
}
