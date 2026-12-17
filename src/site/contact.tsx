import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { api, type ContactDetails } from "./api";
import { CONTACT, SOCIAL } from "./config";

const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** The details in `config.ts`, used until the server answers and for anything left blank there. */
const own = { ...CONTACT, ...SOCIAL };
type Contact = typeof own;

const ContactContext = createContext<Contact>(own);

function merge(details: ContactDetails): Contact {
  const given = Object.fromEntries(Object.entries(details).filter(([key, value]) => key in own && typeof value === "string" && value));
  const all = { ...own, ...given };
  return { ...all, phoneHref: phoneHref(all.phone) };
}

/** Contact details an administrator sets in the app under Settings, General & Contact. */
export function ContactProvider({ children }: { children: ReactNode }) {
  const [contact, setContact] = useState(own);
  useEffect(() => {
    const controller = new AbortController();
    api.contact(controller.signal).then(
      (details) => !controller.signal.aborted && setContact(merge(details)),
      () => undefined, // keep the website's own details
    );
    return () => controller.abort();
  }, []);
  return <ContactContext.Provider value={contact}>{children}</ContactContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useContact = () => useContext(ContactContext);
