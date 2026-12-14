import { useState } from "react";
import { Award } from "lucide-react";

import type { OpportunityCard } from "./api";
import { fileUrl } from "./config";

/**
 * The listing's banner, or a designed placeholder in the EduNext colours (also when the image
 * cannot load), so every card has the same shape. Decorative: the title says what it is.
 */
export function OpportunityBanner({ item, className }: { item: OpportunityCard; className: string }) {
  const [failed, setFailed] = useState(false);
  const src = fileUrl(item.banner_url);
  const initial = (item.organisation || item.title).trim().charAt(0).toUpperCase();
  return (
    <div className={`op-banner ${className}`} aria-hidden="true">
      {src && !failed ? (
        <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
      ) : (
        <div className="op-banner-art">
          <span className="op-banner-initial">{initial || <Award size={20} />}</span>
          <Award className="op-banner-mark" size={48} />
        </div>
      )}
    </div>
  );
}
