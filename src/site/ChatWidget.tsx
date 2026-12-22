import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Mail, MessageSquare, Phone, Search, Send, Star, X } from "lucide-react";

import { api, ChatGone, chatApi, SendError, type ChatKey, type ChatThread } from "./api";
import { appLink } from "./config";
import { useContact } from "./contact";
import { helpArticles as articlesFor } from "./faq";
import { useData } from "./hooks";
import { loadTeam } from "./team";
import "./chat.css";

/**
 * The chat bubble on every website page. The first message goes to the team's help inbox (Message
 * Reports in the administrator portal); the team's replies then appear here, and the visitor can
 * answer, end the chat and rate the help. Replies also go by email (or the team calls back).
 *
 * The conversation is kept on this browser for 7 days after it was last used (localStorage), with
 * "Start a new chat" to clear it, for example on a shared computer. Articles are the site's answers.
 */

type Contact = { name: string; email: string; phone: string };
type Line = {
  id: number | string;
  from: "me" | "us";
  text: string;
  /** The first name of the team member who replied. */
  name?: string;
  state?: "sending" | "sent" | "failed" | "waiting";
  error?: string;
};
type Saved = {
  contact: Contact | null;
  /** Before the chat exists, every line; afterwards, only the visitor's lines still on their way. */
  lines: Line[];
  /** The key to this browser's chat on the server, once the first message reached the team. */
  chat: ChatKey | null;
  /** The conversation as the server last gave it. */
  thread: ChatThread | null;
  /** When the newest reply the visitor has seen was written. */
  seen: string;
};

const STORE = "edunext-chat";
const KEEP_DAYS = 7;
const TEASER_CLOSED = "edunext-chat-teaser-closed";
const WELCOME = "Hi there! Ask us anything about EduNext SL: courses, past papers, tutors or opportunities. Our team reads every message and replies right here.";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EMPTY: Saved = { contact: null, lines: [], chat: null, thread: null, seen: "" };
// How often to look for the team's replies: while the chat is open, and while it is closed.
const CHECK_OPEN = 15_000;
const CHECK_CLOSED = 60_000;

// Each line's id: rising, and after any saved earlier on this browser (they were made the same way).
let lastId = 0;
const newId = () => (lastId = Math.max(lastId + 1, Date.now()));

function load(): Saved {
  try {
    sessionStorage.removeItem(STORE); // where earlier versions kept the chat, for one tab only
    const saved = JSON.parse(localStorage.getItem(STORE) || "null") as (Saved & { savedAt?: number }) | null;
    if (!saved || !Array.isArray(saved.lines)) return EMPTY;
    if (!saved.savedAt || Date.now() - saved.savedAt > KEEP_DAYS * 86_400_000) {
      localStorage.removeItem(STORE);
      return EMPTY;
    }
    // A message that was on its way when the page closed is offered again.
    const lines = saved.lines.map((line) =>
      line.state === "sending" ? { ...line, state: "failed" as const, error: "Not sent. Try again." } : line,
    );
    return { contact: saved.contact ?? null, lines, chat: saved.chat ?? null, thread: saved.thread ?? null, seen: saved.seen ?? "" };
  } catch { /* storage is off or the saved chat is unreadable: start afresh */ }
  return EMPTY;
}

function store(chat: Saved) {
  try {
    if (!chat.contact && !chat.lines.length && !chat.chat) localStorage.removeItem(STORE);
    else localStorage.setItem(STORE, JSON.stringify({ ...chat, savedAt: Date.now() }));
  } catch { /* storage is off */ }
}

/** The newest reply's time: what the visitor has seen once the conversation is in front of them. */
const newestReply = (thread: ChatThread | null) =>
  thread?.lines.filter((line) => line.from === "us").at(-1)?.at ?? "";

function withThread(chat: Saved, thread: ChatThread, reading: boolean): Saved {
  const newest = newestReply(thread);
  return { ...chat, thread, seen: reading && newest > chat.seen ? newest : chat.seen };
}

const replyWay = (contact: Contact) =>
  contact.email ? `by email at ${contact.email}` : `by calling you on ${contact.phone}`;

function Avatars() {
  const team = useData(() => loadTeam(), "team").data ?? [];
  const people = team.filter((member) => member.photo).slice(0, 3);
  return (
    <span className="ec-avatars" aria-hidden="true">
      {people.map((member) => <img key={member.name} src={member.photo} alt="" />)}
      <img src="/edunextsl.jpg" alt="" className="ec-avatar-logo" />
    </span>
  );
}

export default function ChatWidget() {
  const { phone, phoneHref } = useContact();
  const helpArticles = useMemo(() => articlesFor(phone), [phone]);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"messages" | "articles">("messages");
  const [teaser, setTeaser] = useState(false);
  const [{ contact, lines, chat, thread, seen }, setChat] = useState<Saved>(load);
  const [draft, setDraft] = useState("");
  const [asking, setAsking] = useState<null | "email" | "phone">(null);
  const [ending, setEnding] = useState<"" | "asking" | "busy">("");
  const [endError, setEndError] = useState("");
  const [article, setArticle] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const bubble = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLOListElement>(null);
  // The chat key as soon as the server gives it, for messages sent straight after the first.
  const chatKey = useRef<ChatKey | null>(chat);
  const readingNow = useRef(false);

  useEffect(() => {
    chatKey.current = chat;
  }, [chat]);

  useEffect(() => {
    store({ contact, lines, chat, thread, seen });
  }, [contact, lines, chat, thread, seen]);

  // A small invitation, once per visit, a few seconds after the page opens.
  useEffect(() => {
    let closed = false;
    try { closed = sessionStorage.getItem(TEASER_CLOSED) === "1"; } catch { /* storage is off */ }
    if (closed || chat) return;
    const timer = window.setTimeout(() => setTeaser(true), 4000);
    return () => window.clearTimeout(timer);
  }, [chat]);

  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, [open, tab, article, asking]);

  const forget = useCallback(() => {
    chatKey.current = null;
    setChat((current) => ({ ...current, chat: null, thread: null }));
  }, []);

  // Look for the team's replies while the chat is going on and the page is in front.
  const ended = !!thread?.ended;
  useEffect(() => {
    if (!chat || ended) return;
    const stop = new AbortController();
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const next = await chatApi.read(chat, stop.signal);
        setChat((current) => (current.chat === chat ? withThread(current, next, readingNow.current) : current));
      } catch (error) {
        if (error instanceof ChatGone) forget();
      }
    };
    void check();
    const timer = window.setInterval(() => void check(), open ? CHECK_OPEN : CHECK_CLOSED);
    document.addEventListener("visibilitychange", check);
    return () => {
      stop.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [chat, ended, open, forget]);

  // What the conversation shows: the server's lines, then the visitor's still on their way.
  const shown: Line[] = useMemo(
    () => (thread ? [...thread.lines, ...lines.filter((line) => line.from === "me" && line.state !== "sent")] : lines),
    [thread, lines],
  );
  // Replies are new until the visitor has the conversation in front of them.
  const reading = open && tab === "messages";
  const unread = reading ? 0 : (thread?.lines ?? []).filter((line) => line.from === "us" && line.at > seen).length;
  useEffect(() => {
    readingNow.current = reading;
  }, [reading]);

  // Keep the newest line in view, after the notice and reply line below the log have rendered.
  useLayoutEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [shown.length, open, tab, contact, thread?.can_give_feedback, thread?.feedback]);

  const closeTeaser = () => {
    setTeaser(false);
    try { sessionStorage.setItem(TEASER_CLOSED, "1"); } catch { /* storage is off */ }
  };
  const markSeen = () => setChat((current) => ({ ...current, seen: newestReply(current.thread) || current.seen }));
  const show = (which: "messages" | "articles") => {
    closeTeaser();
    if (which === "messages") markSeen();
    setTab(which);
    setArticle(null);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    setAsking(null);
    setEnding("");
    bubble.current?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      if (asking) setAsking(null);
      else if (ending === "asking") setEnding("");
      else close();
    }
  };

  const update = (id: Line["id"], change: Partial<Line>) =>
    setChat((current) => ({ ...current, lines: current.lines.map((line) => (line.id === id ? { ...line, ...change } : line)) }));
  const say = (text: string) =>
    setChat((current) => ({ ...current, lines: [...current.lines, { id: newId(), from: "us", text }] }));
  const settle = (id: Line["id"], next: ChatThread) =>
    setChat((current) => ({ ...withThread(current, next, true), lines: current.lines.filter((line) => line.id !== id) }));

  const deliver = async (line: Line, to: Contact) => {
    update(line.id, { state: "sending", error: undefined });
    try {
      const known = chatKey.current;
      if (known) return settle(line.id, await chatApi.write(known, line.text));
      const { reference, chat: started } = await api.sendMessage({ ...to, message: line.text });
      update(line.id, { state: "sent" });
      if (started) {
        chatKey.current = started;
        setChat((current) => ({ ...current, chat: started }));
        // The conversation itself arrives with the next check for replies.
        return;
      }
      const thanks = to.name ? `Thank you, ${to.name.split(" ")[0]}!` : "Thank you!";
      say(`${thanks} Your message has reached our team${reference ? ` (reference ${reference})` : ""}. We will reply ${replyWay(to)}.`);
    } catch (error) {
      if (error instanceof ChatGone) {
        forget();
        return update(line.id, { state: "failed", error: "This chat is no longer available. Try again to start a new one." });
      }
      update(line.id, { state: "failed", error: error instanceof SendError ? error.message : "Not sent. Try again." });
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const line: Line = { id: newId(), from: "me", text, state: contact ? "sending" : "waiting" };
    setChat((current) => ({ ...current, lines: [...current.lines, line] }));
    setDraft("");
    if (contact) void deliver(line, contact);
  };

  const waiting = lines.filter((line) => line.state === "waiting");
  const setContact = async (next: Contact) => {
    setChat((current) => ({ ...current, contact: next }));
    setAsking(null);
    // One after another: the first starts the chat, the others are written into it.
    for (const line of waiting) await deliver(line, next);
  };

  const endChat = async () => {
    if (!chat) return;
    setEnding("busy");
    setEndError("");
    try {
      const next = await chatApi.end(chat);
      setChat((current) => ({ ...current, thread: next }));
      setEnding("");
    } catch (error) {
      if (error instanceof ChatGone) forget();
      setEndError(error instanceof SendError ? error.message : "The chat was not ended. Try again.");
      setEnding("asking");
    }
  };
  const startNew = () => {
    chatKey.current = null;
    setChat(EMPTY);
    setDraft("");
    setEnding("");
    setEndError("");
  };

  const found = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return helpArticles
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => words.every((word) => `${item.q} ${item.a}`.toLowerCase().includes(word)))
      // Articles whose question has the words come before those that only mention them.
      .sort((x, y) => Number(words.every((w) => y.item.q.toLowerCase().includes(w))) - Number(words.every((w) => x.item.q.toLowerCase().includes(w))));
  }, [query, helpArticles]);

  const canWrite = !thread || thread.can_write;
  return (
    <div className="ec">
      {teaser && !open && (
        <div className="ec-teaser" role="complementary" aria-label="Chat with EduNext SL">
          <button type="button" className="ec-teaser-close" onClick={closeTeaser} aria-label="Close the chat invitation">
            <X size={14} aria-hidden="true" />
          </button>
          <div className="ec-teaser-top">
            <p><strong>Questions? Chat with us!</strong><span>Our team replies right here</span></p>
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
          <header className={`ec-head${tab === "messages" && shown.length ? " ec-head--compact" : ""}`}>
            <div className="ec-head-bar">
              <div className="ec-tabs" role="tablist" aria-label="Chat sections">
                {(["messages", "articles"] as const).map((name) => (
                  <button
                    key={name}
                    type="button"
                    role="tab"
                    aria-selected={tab === name}
                    className={tab === name ? "is-on" : ""}
                    onClick={() => { setTab(name); setArticle(null); setAsking(null); if (name === "messages") markSeen(); }}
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
                <span>{thread ? `Reference ${thread.reference} · ${thread.status_label}` : "Our team replies right here"}</span>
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
                {shown.map((line, index) => (
                  <LineItem key={line.id} line={line} onRetry={contact ? () => void deliver(line, contact) : undefined}>
                    {/* After the first message: where it went, and how else the team will answer. */}
                    {thread && contact && index === 0 && (
                      <li className="ec-line ec-line--us">
                        <img src="/edunextsl.jpg" alt="" className="ec-line-avatar" />
                        <p>
                          {contact.name ? `Thank you, ${contact.name.split(" ")[0]}! ` : "Thank you! "}
                          Your message has reached our team (reference {thread.reference}). Their reply will appear here, and we will
                          also reach you {replyWay(contact)}.
                        </p>
                      </li>
                    )}
                  </LineItem>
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
                {thread && (thread.can_give_feedback || thread.feedback) && (
                  <li className="ec-line ec-line--us">
                    <img src="/edunextsl.jpg" alt="" className="ec-line-avatar" />
                    {thread.feedback ? (
                      <div className="ec-feedback ec-feedback--done">
                        <Stars value={thread.feedback.rating} />
                        <p>Thank you for your feedback! It helps us help students better.</p>
                      </div>
                    ) : (
                      <FeedbackCard
                        chat={chat}
                        intro={thread.ended ? "This chat has ended." : "Our team has marked your question as answered."}
                        onDone={(next) => setChat((current) => ({ ...current, thread: next }))}
                        onGone={forget}
                      />
                    )}
                  </li>
                )}
              </ol>
              {waiting.length > 0 && !contact && <p className="ec-notice">Please choose how we can reply to send your message.</p>}
              {contact && canWrite && (
                ending ? (
                  <div className="ec-reply-to ec-confirm" role="group" aria-label="End this chat">
                    <span>{endError || "End this chat? You can then rate our help."}</span>
                    <button type="button" data-autofocus disabled={ending === "busy"} onClick={() => void endChat()}>
                      {ending === "busy" ? "Ending…" : "End chat"}
                    </button>
                    <button type="button" disabled={ending === "busy"} onClick={() => { setEnding(""); setEndError(""); }}>Keep chatting</button>
                  </div>
                ) : (
                  <p className="ec-reply-to">
                    Replies here and {replyWay(contact)}.{" "}
                    {thread
                      ? <button type="button" onClick={() => setEnding("asking")}>End chat</button>
                      : <button type="button" onClick={() => setAsking(contact.email ? "email" : "phone")}>Change</button>}
                  </p>
                )
              )}
              {canWrite ? (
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
              ) : (
                <div className="ec-ended">
                  <span>{thread?.feedback ? "This chat has ended." : "Need something else?"}</span>
                  <button type="button" className="ec-pill ec-pill--primary" onClick={startNew}>
                    <MessageSquare size={16} aria-hidden="true" /> Start a new chat
                  </button>
                </div>
              )}
              {asking && <ContactCard kind={asking} initial={contact} onCancel={() => setAsking(null)} onSave={(next) => void setContact(next)} />}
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
                <a href={phoneHref}>or call {phone}</a>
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
        aria-label={open ? "Close chat" : unread ? `Chat with EduNext SL: ${unread} new ${unread === 1 ? "reply" : "replies"}` : "Chat with EduNext SL"}
      >
        {open ? <X size={26} aria-hidden="true" /> : <MessageSquare size={26} aria-hidden="true" />}
        {!open && unread > 0 && <span className="ec-badge">{unread}</span>}
      </button>
    </div>
  );
}

/** One line of the conversation, and anything that follows it. */
function LineItem({ line, onRetry, children }: { line: Line; onRetry?: () => void; children?: ReactNode }) {
  return (
    <>
      <li className={`ec-line ec-line--${line.from}`}>
        {line.from === "us" && <img src="/edunextsl.jpg" alt="" className="ec-line-avatar" />}
        <div>
          {/* A reply from the team (the server always gives a name, empty for the team as a whole). */}
          {line.from === "us" && line.name !== undefined && (
            <span className="ec-line-name">{line.name ? `${line.name} · EduNext SL` : "EduNext SL team"}</span>
          )}
          <p>{line.text}</p>
          {line.from === "me" && line.state && (
            <span className={`ec-state ec-state--${line.state}`}>
              {line.state === "sending" && "Sending…"}
              {line.state === "sent" && "Sent"}
              {line.state === "waiting" && "Waiting for your contact details"}
              {line.state === "failed" && (
                <>
                  {line.error}{" "}
                  {onRetry && <button type="button" onClick={onRetry}>Try again</button>}
                </>
              )}
            </span>
          )}
        </div>
      </li>
      {children}
    </>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <span className="ec-stars" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={18} aria-hidden="true" className={n <= value ? "is-on" : ""} />)}
    </span>
  );
}

const RATINGS = ["Very poor", "Poor", "Okay", "Good", "Excellent"];

/** "How did we do?": 1 to 5 stars and an optional comment, sent once. */
function FeedbackCard({ chat, intro, onDone, onGone }: {
  chat: ChatKey | null;
  intro: string;
  onDone: (thread: ChatThread) => void;
  onGone: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!chat || busy) return;
    if (!rating) return setError("Choose from 1 to 5 stars.");
    setBusy(true);
    setError("");
    try {
      onDone(await chatApi.feedback(chat, rating, comment.trim()));
    } catch (failure) {
      if (failure instanceof ChatGone) return onGone();
      setError(failure instanceof SendError ? failure.message : "Your feedback was not sent. Try again.");
      setBusy(false);
    }
  };

  const lit = hover || rating;
  return (
    <form className="ec-feedback" onSubmit={(event) => void send(event)} noValidate>
      <p><strong>{intro}</strong><br />How did we do?</p>
      <div className="ec-rate" role="radiogroup" aria-label="Rate our help" onMouseLeave={() => setHover(0)}>
        {RATINGS.map((label, index) => {
          const n = index + 1;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} out of 5: ${label}`}
              className={n <= lit ? "is-on" : ""}
              onMouseEnter={() => setHover(n)}
              onClick={() => { setRating(n); setError(""); }}
            >
              <Star size={24} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <span className="ec-rate-label" aria-hidden="true">{lit ? RATINGS[lit - 1] : "\u00a0"}</span>
      <label className="ec-sr" htmlFor="ec-feedback-comment">Anything to add? (optional)</label>
      <textarea
        id="ec-feedback-comment"
        className="ec-input ec-feedback-comment"
        value={comment}
        maxLength={1000}
        rows={2}
        placeholder="Anything to add? (optional)"
        onChange={(e) => setComment(e.target.value)}
      />
      {error && <p className="ec-error" role="alert">{error}</p>}
      <button type="submit" className="ec-pill ec-pill--primary" disabled={busy}>
        {busy ? "Sending…" : "Send feedback"}
      </button>
    </form>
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
