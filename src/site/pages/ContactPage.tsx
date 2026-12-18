import { useState, type FormEvent } from "react";
import { CheckCircle2, LifeBuoy, Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";

import { api, SendError } from "../api";
import { appLink } from "../config";
import { useContact } from "../contact";
import { useTitle } from "../hooks";
import { PageHero } from "../ui";

const EMPTY = { name: "", email: "", phone: "", message: "" };

/** Contact Us: the details set in the app's Settings, and a form that reaches the team's Message Reports. */
export default function ContactPage() {
  useTitle("Contact us");
  const contact = useContact();
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<string | null>(null);

  const social = [
    { href: contact.facebook, label: "Facebook", icon: FaFacebookF },
    { href: contact.linkedin, label: "LinkedIn", icon: FaLinkedinIn },
    { href: contact.instagram, label: "Instagram", icon: FaInstagram },
    { href: contact.x, label: "X", icon: FaXTwitter },
  ].filter((item) => item.href);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) return setError("Enter your name.");
    if (!form.email.trim() && !form.phone.trim()) return setError("Enter your email or phone number, so we can reply.");
    if (form.message.trim().length < 5) return setError("Write your message.");
    setSending(true);
    setError("");
    try {
      const result = await api.sendMessage({ ...form, message: form.message.trim() });
      setSent(result.reference ?? "");
      setForm(EMPTY);
    } catch (e) {
      setError(e instanceof SendError ? e.message : "Your message was not sent. Please try again in a moment.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHero eyebrow="We are here to help" title="Contact us">
        <p>Questions about courses, past papers, opportunities or your account? Send us a message and the EduNext SL team will reply.</p>
      </PageHero>
      <section className="ws-section ws-section-soft">
        <div className="ws-wrap ct-layout">
          <aside className="ws-card ct-details" aria-labelledby="ct-reach">
            <h2 id="ct-reach" className="ws-h3">Reach us directly</h2>
            <ul>
              {contact.phone && (
                <li><Phone size={18} aria-hidden="true" /><div><span>Phone</span><a href={contact.phoneHref}>{contact.phone}</a></div></li>
              )}
              {contact.email && (
                <li><Mail size={18} aria-hidden="true" /><div><span>Email</span><a href={`mailto:${contact.email}`}>{contact.email}</a></div></li>
              )}
              {contact.location && (
                <li><MapPin size={18} aria-hidden="true" /><div><span>Location</span>{contact.location}</div></li>
              )}
              <li><LifeBuoy size={18} aria-hidden="true" /><div><span>Already a student?</span><a href={appLink.support}>Use the Help Centre in the app</a></div></li>
            </ul>
            {social.length > 0 && (
              <div className="ct-social">
                {social.map(({ href, label, icon: Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`EduNext SL on ${label}`}><Icon aria-hidden="true" /></a>
                ))}
              </div>
            )}
          </aside>

          <div className="ws-card ct-form-card">
            {sent !== null ? (
              <div className="ct-sent" role="status">
                <CheckCircle2 size={40} aria-hidden="true" />
                <h2 className="ws-h3">Thank you. Your message was sent.</h2>
                <p className="ws-muted">
                  The team will reply by email or phone.{sent && <> Your reference is <strong>{sent}</strong>.</>}
                </p>
                <button type="button" className="ws-btn ws-btn-outline" onClick={() => setSent(null)}>Send another message</button>
              </div>
            ) : (
              <form onSubmit={(event) => void submit(event)} noValidate>
                <h2 className="ws-h3">Send us a message</h2>
                <div className="ct-row">
                  <label className="ws-field">Your name
                    <input value={form.name} maxLength={120} autoComplete="name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </label>
                  <label className="ws-field">Email
                    <input type="email" value={form.email} maxLength={254} autoComplete="email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </label>
                </div>
                <label className="ws-field">Phone (optional)
                  <input type="tel" value={form.phone} maxLength={30} autoComplete="tel" placeholder="076 123 456" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </label>
                <label className="ws-field">Message
                  <textarea value={form.message} maxLength={3000} rows={6} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                </label>
                <p className="ws-muted ws-small">We use your details only to reply to you. See our <a href="/privacy-policy">Privacy Policy</a>.</p>
                {error && <p role="alert" className="ct-error">{error}</p>}
                <button type="submit" className="ws-btn" disabled={sending}>{sending ? "Sending…" : "Send message"}</button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
