import { useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Mail, MessageSquare, Phone, Search, Send, X } from "lucide-react";

import { api, SendError } from "./api";
import { appLink, CONTACT } from "./config";
import { helpArticles } from "./faq";
import { team } from "./team";
import "./chat.css";

/**
 * The chat bubble on every website page. Messages go to the team's help inbox (Message Reports in
 * the administrator portal) and are answered by email or phone; Articles are the site's answers.
 * The conversation is kept for this browser tab only (sessionStorage), never on a shared device.
 */

type Contact = { name: string; email: string; phone: string };
type Line = { id: number; from: "me" | "us"; text: string; state?: "sending" | "sent" | "failed" | "waiting"; error?: string };
type Saved = { contact: Contact | null; lines: Line[] };

const STORE = "edunext-chat";
const TEASER_CLOSED = "edunext-chat-teaser-closed";
const WELCOME = "Hi there! Ask us anything about EduNext SL: courses, past papers, tutors or opportunities. Our team reads every message.";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Each line's id: rising, and after any saved earlier in this tab (they were made the same way).
let lastId = 0;
const newId = () => (lastId = Math.max(lastId + 1, Date.now()));

function load(): Saved {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) || "null") as Saved | null;
    if (saved && Array.isArray(saved.lines)) {
      // A message that was on its way when the page closed is offered again.
      const lines = saved.lines.map((line) =>
        line.state === "sending" ? { ...line, state: "failed" as const, error: "Not sent. Try again." } : line,
      );
      return { contact: saved.contact ?? null, lines };
    }
  } catch { /* storage is off or the saved chat is unreadable: start afresh */ }
  return { contact: null, lines: [] };
}

const replyWay = (contact: Contact) =>
  contact.email ? `by email at ${contact.email}` : `by calling you on ${contact.phone}`;

function Avatars() {
  const people = team.filter((member) => member.photo).slice(0, 3);
  return (
    <span className="ec-avatars" aria-hidden="true">
      {people.map((member) => <img key={member.name} src={member.photo} alt="" />)}
      <img src="/edunextsl.jpg" alt="" className="ec-avatar-logo" />
    </span>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"messages" | "articles">("messages");
  const [teaser, setTeaser] = useState(false);
  const [{ contact, lines }, setChat] = useState<Saved>(load);
  const [draft, setDraft] = useState("");
  const [asking, setAsking] = useState<null | "email" | "phone">(null);
  const [article, setArticle] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const bubble = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLOListElement>(null);

  useEffect(() => {
    try { sessionStorage.setItem(STORE, JSON.stringify({ contact, lines })); } catch { /* storage is off */ }
  }, [contact, lines]);

  // A small invitation, once per visit, a few seconds after the page opens.
  useEffect(() => {
    let closed = false;
    try { closed = sessionStorage.getItem(TEASER_CLOSED) === "1"; } catch { /* storage is off */ }
    if (closed) return;
    const timer = window.setTimeout(() => setTeaser(true), 4000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, [open, tab, article, asking]);

  // Keep the newest line in view, after the notice and reply line below the log have rendered.
  useLayoutEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [lines, open, tab, contact]);

  const closeTeaser = () => {
    setTeaser(false);
    try { sessionStorage.setItem(TEASER_CLOSED, "1"); } catch { /* storage is off */ }
  };
  const show = (which: "messages" | "articles") => {
    closeTeaser();
    setTab(which);
    setArticle(null);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    setAsking(null);
    bubble.current?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      if (asking) setAsking(null);
      else close();
    }
  };

  const update = (id: number, change: Partial<Line>) =>
    setChat((chat) => ({ ...chat, lines: chat.lines.map((line) => (line.id === id ? { ...line, ...change } : line)) }));
  const say = (text: string) =>
    setChat((chat) => ({ ...chat, lines: [...chat.lines, { id: newId(), from: "us", text }] }));

  const deliver = async (line: Line, to: Contact) => {
    update(line.id, { state: "sending", error: undefined });
    try {
      const { reference } = await api.sendMessage({ ...to, message: line.text });
      update(line.id, { state: "sent" });
      const thanks = to.name ? `Thank you, ${to.name.split(" ")[0]}!` : "Thank you!";
      say(`${thanks} Your message has reached our team${reference ? ` (reference ${reference})` : ""}. We will reply ${replyWay(to)}.`);
    } catch (error) {
      update(line.id, { state: "failed", error: error instanceof SendError ? error.message : "Not sent. Try again." });
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const line: Line = { id: newId(), from: "me", text, state: contact ? "sending" : "waiting" };
    setChat((chat) => ({ ...chat, lines: [...chat.lines, line] }));
    setDraft("");
    if (contact) void deliver(line, contact);
  };

  const waiting = lines.filter((line) => line.state === "waiting");
  const setContact = (next: Contact) => {
    setChat((chat) => ({ ...chat, contact: next }));
    setAsking(null);
    waiting.forEach((line) => void deliver(line, next));
  };

  const found = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return helpArticles
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => words.every((word) => `${item.q} ${item.a}`.toLowerCase().includes(word)))
      // Articles whose question has the words come before those that only mention them.
      .sort((x, y) => Number(words.every((w) => y.item.q.toLowerCase().includes(w))) - Number(words.every((w) => x.item.q.toLowerCase().includes(w))));
  }, [query]);

  return (
    <div className="ec">
      {teaser && !open && (
        <div className="ec-teaser" role="complementary" aria-label="Chat with EduNext SL">
          <button type="button" className="ec-teaser-close" onClick={closeTeaser} aria-label="Close the chat invitation">
            <X size={14} aria-hidden="true" />
          </button>
          <div className="ec-teaser-top">
            <p><strong>Questions? Chat with us!</strong><span>Our team replies by email or phone</span></p>
            <Avatars />
          </div>
          <div className="ec-teaser-actions">
            <button type="button" className="ec-pill ec-pill--primary" onClick={() => show("messages")}>
              <MessageSquare size={16} aria-hidden="true" /> Chat with us
            </button>
            <button type="button" className="ec-pill" onClick={() => show("articles")}>
              <Search size={16} aria-hidden="true" /> Search
            </button>
          </div>
        </div>
      )}

      {open && (
        <div ref={panel} id="ec-panel" className="ec-panel" role="dialog" aria-label="Chat with EduNext SL" onKeyDown={onKeyDown}>
          <header className={`ec-head${tab === "messages" && lines.length ? " ec-head--compact" : ""}`}>
            <div className="ec-head-bar">
              <div className="ec-tabs" role="tablist" aria-label="Chat sections">
                {(["messages", "articles"] as const).map((name) => (
                  <button
                    key={name}
                    type="button"
                    role="tab"
                    aria-selected={tab === name}
                    className={tab === name ? "is-on" : ""}
                    onClick={() => { setTab(name); setArticle(null); setAsking(null); }}
                  >
                    {name === "messages" ? <MessageSquare size={15} aria-hidden="true" /> : <BookOpen size={15} aria-hidden="true" />}
                    {name === "messages" ? "Messages" : "Articles"}
                  </button>
                ))}
              </div>
              <button type="button" className="ec-icon-btn" onClick={close} aria-label="Close chat">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            {tab === "messages" ? (
              <div className="ec-head-intro">
                <Avatars />
                <strong>Questions? Chat with us!</strong>
                <span>Our team replies by email or phone</span>
              </div>
            ) : article === null ? (
              <div className="ec-head-search">
                <strong>How can we help you?</strong>
                <label className="ec-search">
                  <Search size={17} aria-hidden="true" />
                  <span className="ec-sr">Search our answers</span>
                  <input data-autofocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search our answers…" />
                </label>
              </div>
            ) : (
              <div className="ec-head-article">
                <button type="button" className="ec-icon-btn" data-autofocus onClick={() => setArticle(null)} aria-label="Back to all articles">
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <strong>{helpArticles[article].q}</strong>
              </div>
            )}
          </header>

          {tab === "messages" ? (
            <div className="ec-body ec-body--chat">
              <ol ref={log} className="ec-log" aria-live="polite">
                <li className="ec-line ec-line--us"><img src="/edunextsl.jpg" alt="" className="ec-line-avatar" /><p>{WELCOME}</p></li>
                {lines.map((line) => (
                  <li key={line.id} className={`ec-line ec-line--${line.from}`}>
                    {line.from === "us" && <img src="/edunextsl.jpg" alt="" className="ec-line-avatar" />}
                    <div>
                      <p>{line.text}</p>
                      {line.from === "me" && (
                        <span className={`ec-state ec-state--${line.state}`}>
                          {line.state === "sending" && "Sending…"}
                          {line.state === "sent" && "Sent"}
                          {line.state === "waiting" && "Waiting for your contact details"}
                          {line.state === "failed" && (
                            <>
                              {line.error}{" "}
                              {contact && <button type="button" onClick={() => void deliver(line, contact)}>Try again</button>}
                            </>
                          )}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
                {waiting.length > 0 && !contact && (
                  <li className="ec-line ec-line--us">
                    <img src="/edunextsl.jpg" alt="" className="ec-line-avatar" />
                    <div>
                      <p><strong>Just in case you leave or we reply later:</strong><br /><em>how do you want us to get back to you?</em></p>
                      <div className="ec-choose">
                        <button type="button" onClick={() => setAsking("email")}><Mail size={15} aria-hidden="true" /> Email</button>
                        <button type="button" onClick={() => setAsking("phone")}><Phone size={15} aria-hidden="true" /> Phone</button>
                      </div>
                    </div>
                  </li>
                )}
              </ol>
              {waiting.length > 0 && !contact && <p className="ec-notice">Please choose how we can reply to send your message.</p>}
              {contact && (
                <p className="ec-reply-to">
                  Replies {replyWay(contact)}.{" "}
                  <button type="button" onClick={() => setAsking(contact.email ? "email" : "phone")}>Change</button>
                </p>
              )}
              <form className="ec-compose" onSubmit={submit}>
                <label className="ec-sr" htmlFor="ec-draft">Your message</label>
                <textarea
                  id="ec-draft"
                  data-autofocus
                  value={draft}
                  maxLength={3000}
                  rows={2}
                  placeholder="Write your message…"
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); }
                  }}
                />
                <button type="submit" className="ec-send" disabled={!draft.trim()} aria-label="Send message">
                  <Send size={18} aria-hidden="true" />
                </button>
              </form>
              {asking && <ContactCard kind={asking} initial={contact} onCancel={() => setAsking(null)} onSave={setContact} />}
            </div>
          ) : article === null ? (
            <div className="ec-body">
              {found.length ? (
                <ul className="ec-articles">
                  {found.map(({ item, index }) => (
                    <li key={item.q}>
                      <button type="button" onClick={() => setArticle(index)}>
                        <span>
                          <strong><BookOpen size={15} aria-hidden="true" /> {item.q}</strong>
                          <small>{item.a}</small>
                        </span>
                        <ChevronRight size={18} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ec-empty">No answers match “{query}”. <button type="button" onClick={() => show("messages")}>Ask our team</button></p>
              )}
              <p className="ec-more">More guides are in the <a href={appLink.support}>Help Centre</a> once you sign in.</p>
            </div>
          ) : (
            <div className="ec-body ec-article">
              <p>{helpArticles[article].a}</p>
              <div className="ec-article-help">
                <span>Still need help?</span>
                <button type="button" className="ec-pill ec-pill--primary" onClick={() => show("messages")}>
                  <MessageSquare size={16} aria-hidden="true" /> Message our team
                </button>
                <a href={CONTACT.phoneHref}>or call {CONTACT.phone}</a>
              </div>
            </div>
          )}
        </div>
      )}

      <button
        ref={bubble}
        type="button"
        className={`ec-bubble${open ? " is-open" : ""}`}
        onClick={() => (open ? close() : show(tab))}
        aria-expanded={open}
        aria-controls="ec-panel"
        aria-label={open ? "Close chat" : "Chat with EduNext SL"}
      >
        {open ? <X size={26} aria-hidden="true" /> : <MessageSquare size={26} aria-hidden="true" />}
      </button>
    </div>
  );
}

/** "What is your email address?" or "What is your phone number?", over the chat. */
function ContactCard({ kind, initial, onCancel, onSave }: {
  kind: "email" | "phone";
  initial: Contact | null;
  onCancel: () => void;
  onSave: (contact: Contact) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [value, setValue] = useState(kind === "email" ? initial?.email ?? "" : (initial?.phone ?? "").replace(/^\+232\s*/, ""));
  const [error, setError] = useState("");

  const save = (event: FormEvent) => {
    event.preventDefault();
    const text = value.trim();
    if (kind === "email") {
      if (!EMAIL.test(text)) return setError("Enter a valid email address, like name@example.com.");
      return onSave({ name: name.trim(), email: text, phone: "" });
    }
    const digits = text.replace(/[\s()-]/g, "").replace(/^0/, "");
    if (!/^\d{7,9}$/.test(digits)) return setError("Enter your phone number, like 76 123 456.");
    onSave({ name: name.trim(), email: "", phone: `+232 ${digits}` });
  };

  return (
    <div className="ec-card-wrap">
      <form className="ec-card" onSubmit={save} noValidate>
        <button type="button" className="ec-card-close" onClick={onCancel} aria-label="Cancel">
          <X size={16} aria-hidden="true" />
        </button>
        <h3>{kind === "email" ? "What is your email address?" : "What is your phone number?"}</h3>
        <p>{kind === "email" ? "Enter your email so our team can reply to you." : "Enter your phone so our team can call you back."}</p>
        <label className="ec-sr" htmlFor="ec-name">Your name (optional)</label>
        <input id="ec-name" className="ec-input" value={name} maxLength={120} autoComplete="name" placeholder="Your name (optional)" onChange={(e) => setName(e.target.value)} />
        <label className="ec-sr" htmlFor="ec-contact">{kind === "email" ? "Email address" : "Phone number"}</label>
        {kind === "email" ? (
          <input
            id="ec-contact" data-autofocus className="ec-input" type="email" inputMode="email" autoComplete="email" maxLength={254}
            value={value} placeholder="Enter your email address…" aria-invalid={!!error} aria-describedby={error ? "ec-contact-error" : undefined}
            onChange={(e) => { setValue(e.target.value); setError(""); }}
          />
        ) : (
          <div className="ec-phone">
            <span aria-hidden="true">🇸🇱 +232</span>
            <input
              id="ec-contact" data-autofocus className="ec-input" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={16}
              value={value} placeholder="76 123 456" aria-invalid={!!error} aria-describedby={error ? "ec-contact-error" : undefined}
              onChange={(e) => { setValue(e.target.value); setError(""); }}
            />
          </div>
        )}
        {error && <p id="ec-contact-error" className="ec-error" role="alert">{error}</p>}
        <button type="submit" className="ec-pill ec-pill--primary ec-card-save">
          {kind === "email" ? "Set my email" : "Set my phone"}
        </button>
      </form>
    </div>
  );
}
