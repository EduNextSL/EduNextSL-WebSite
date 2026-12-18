import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";

import { appLink } from "../site/config";
import { useContact } from "../site/contact";
import "../site/theme.css";

export default function Footer() {
  const contact = useContact();
  const social = [
    { href: contact.facebook, label: "Facebook", icon: FaFacebookF },
    { href: contact.linkedin, label: "LinkedIn", icon: FaLinkedinIn },
    { href: contact.instagram, label: "Instagram", icon: FaInstagram },
    { href: contact.x, label: "X", icon: FaXTwitter },
  ].filter((item) => item.href);
  return (
    <footer className="lp-footer" id="contact">
      <div className="lp-wrap">
        <div className="lp-footer-grid">
          <section aria-labelledby="footer-about">
            <Link to="/" className="th-logo lp-footer-logo" aria-label="EduNext SL home">
              <img src="/edunextsl.jpg" alt="" width="40" height="40" />
              <span id="footer-about">EduNext <b>SL</b></span>
            </Link>
            <p>An online learning platform helping students in Sierra Leone learn, prepare for exams and find opportunities.</p>
            {social.length > 0 && (
              <div className="lp-social">
                {social.map(({ href, label, icon: Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`EduNext SL on ${label}`}><Icon aria-hidden="true" /></a>
                ))}
              </div>
            )}
          </section>

          <section aria-labelledby="footer-quick">
            <h2 id="footer-quick">Quick links</h2>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/#about">About Us</Link></li>
              <li><Link to="/#services">Services</Link></li>
              <li><Link to="/news">News</Link></li>
              <li><Link to="/contact">Contact us</Link></li>
              <li><a href={appLink.register}>Get Started</a></li>
              <li><a href={appLink.login}>Log in</a></li>
            </ul>
          </section>

          <section aria-labelledby="footer-learning">
            <h2 id="footer-learning">Learning resources</h2>
            <ul>
              <li><Link to="/courses">Courses</Link></li>
              <li><Link to="/past-papers">Past papers</Link></li>
              <li><Link to="/tutors">Tutors</Link></li>
              <li><Link to="/become-a-tutor">Become a tutor</Link></li>
            </ul>
          </section>

          <section aria-labelledby="footer-opportunities">
            <h2 id="footer-opportunities">Opportunities</h2>
            <ul>
              <li><Link to="/opportunities?category=scholarships">Scholarships</Link></li>
              <li><Link to="/opportunities?category=internships">Internships</Link></li>
              <li><Link to="/opportunities">All opportunities</Link></li>
            </ul>
          </section>

          <section aria-labelledby="footer-contact">
            <h2 id="footer-contact">Contact</h2>
            <ul className="lp-footer-contact">
              <li><MapPin size={17} aria-hidden="true" /><span>{contact.location}</span></li>
              <li><Phone size={17} aria-hidden="true" /><a href={contact.phoneHref}>{contact.phone}</a></li>
              {contact.email && <li><Mail size={17} aria-hidden="true" /><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
            </ul>
          </section>
        </div>

        <div className="lp-footer-bottom">
          <span>© {new Date().getFullYear()} EduNext SL. All rights reserved.</span>
          <nav aria-label="Legal">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms and Conditions</Link>
            <Link to="/data-deletion">Data deletion</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
