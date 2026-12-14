import { FileText } from "lucide-react";

import LegalLayout, { SupportEmail, type LegalSection } from "./LegalLayout";

const sections: LegalSection[] = [
  {
    id: "about-these-terms",
    title: "About these terms",
    body: <p>These Terms &amp; Conditions apply to your access to and use of the EduNext SL website and its learning resources, information, and services. By using the website, you agree to these terms. If you do not agree, please do not use the website.</p>,
  },
  {
    id: "who-may-use",
    title: "Who may use the website",
    body: <p>You may use EduNext SL for lawful learning and personal purposes. If you are under the age of 18, please use the website with the involvement of a parent, guardian, or responsible adult where appropriate.</p>,
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: (
      <>
        <p>You agree not to misuse the website, interfere with its operation, attempt to access accounts or systems without authorization, upload harmful material, or use the service in a way that violates applicable laws or another person's rights.</p>
        <p>Unless a resource says otherwise, you may use materials for your own educational purposes. Do not republish, sell, or distribute materials in a way that infringes the rights of EduNext SL or their respective owners.</p>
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
    id: "accounts-and-security",
    title: "Accounts and security",
    body: <p>If account features are made available, you are responsible for providing accurate information and protecting access to your account. Notify us if you believe your account has been used without your permission. We may suspend access when reasonably necessary to protect users or the service.</p>,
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
        <p>We may update, pause, or remove parts of the website as we maintain and improve the service. To the extent permitted by applicable law, the website is provided on an “as is” and “as available” basis, without guarantees that it will always be uninterrupted or error-free.</p>
        <p>Nothing in these terms excludes liability that cannot lawfully be excluded. To the extent permitted by law, EduNext SL is not liable for indirect loss arising from your use of, or inability to use, the website.</p>
      </>
    ),
  },
  {
    id: "changes-and-contact",
    title: "Changes and contact",
    body: (
      <>
        <p>We may revise these terms when the website or applicable requirements change. Updated terms will be posted on this page. Continued use after an update means you accept the revised terms.</p>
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
      updated="13 December 2026"
      intro={<p>These terms explain the basic rules for using EduNext SL. Please read them together with any notices shown alongside a specific resource or service.</p>}
      sections={sections}
    />
  );
}
