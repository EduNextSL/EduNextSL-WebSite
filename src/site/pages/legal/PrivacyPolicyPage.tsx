import { ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

import LegalLayout, { SupportEmail, type LegalSection } from "./LegalLayout";

const sections: LegalSection[] = [
  {
    id: "information-we-handle",
    title: "Information we handle",
    body: (
      <>
        <p>When you browse EduNext SL, our hosting provider may receive basic technical information such as your IP address, browser type, and requests needed to deliver and protect the website.</p>
        <p>If you contact us, we will use the details and message you provide to respond. If you choose to use a feature that requests information, we will explain what is needed and why at the point of collection.</p>
      </>
    ),
  },
  {
    id: "how-we-use-information",
    title: "How we use information",
    body: <p>We use information to operate, secure, maintain, and improve EduNext SL; respond to questions; and provide features you request. We do not sell personal information.</p>,
  },
  {
    id: "cookies",
    title: "Cookies and similar technologies",
    body: <p>The website may use technologies that are necessary for its operation, security, or user preferences. Your browser can provide controls for cookies and site data. Blocking them may affect some features. We count visits and the pages viewed with Vercel Web Analytics, which uses no cookies and does not identify you.</p>,
  },
  {
    id: "service-providers",
    title: "Service providers and external links",
    body: (
      <>
        <p>Our hosting and infrastructure providers may process technical information on our behalf to deliver the website. We may also link to third-party services, such as schools, scholarship providers, or other learning resources. Those services have their own privacy policies and practices.</p>
        <p>If social sign-in or another third-party feature is introduced, the relevant provider may share information with us as described when you authorize that feature. You can review and revoke permissions through the provider.</p>
      </>
    ),
  },
  {
    id: "retention-and-security",
    title: "Retention and security",
    body: <p>We keep information only for as long as reasonably needed for the purposes described in this policy, to meet applicable requirements, or to resolve issues. We use reasonable measures to protect information, but no internet transmission or storage method can be guaranteed completely secure.</p>,
  },
  {
    id: "children",
    title: "Children and young people",
    body: <p>EduNext SL is intended to support students, including young people. We do not knowingly ask children to provide personal information that is not needed to use a feature. A parent or guardian who believes a child has provided personal information may contact us to request its review or deletion.</p>,
  },
  {
    id: "your-choices",
    title: "Your choices and requests",
    body: (
      <p>
        Depending on where you live and the information involved, you may be able to request access to, correction of, or deletion of information we hold about you. Contact us with your request. We may need to verify your identity before acting. To delete your account, see <Link to="/data-deletion">Data deletion</Link>.
      </p>
    ),
  },
  {
    id: "changes-and-contact",
    title: "Changes and contact",
    body: (
      <p>
        We may update this policy as the website or our practices change. The latest version will be posted here with its revision date. For privacy questions or requests, contact us at <SupportEmail />.
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      icon={ShieldCheck}
      title="Privacy Policy"
      updated="13 December 2026"
      intro={<p>This policy describes how EduNext SL handles information when you visit our website or contact us. It applies to the website and its current features.</p>}
      sections={sections}
    />
  );
}
