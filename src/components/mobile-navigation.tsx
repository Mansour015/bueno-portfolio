"use client";

import { useState } from "react";
import type { NavigationItem } from "@/content/homepage";
import { site } from "@/content/site";

export function MobileNavigation({ items }: { items: NavigationItem[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mobile-navigation">
      <button className="menu-toggle" type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((value) => !value)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav className="mobile-menu" id="mobile-menu" data-open={open} aria-label="Mobile navigation">
        {items.map((item) => <a key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}</a>)}
        <a href={site.contact.whatsappUrl} target="_blank" rel="noreferrer" aria-label="Book a shoot with Bueno on WhatsApp" onClick={() => setOpen(false)}>Book a shoot ↗</a>
      </nav>
    </div>
  );
}
