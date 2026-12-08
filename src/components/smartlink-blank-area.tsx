'use client';

import { useEffect } from "react";

const SMARTLINK_URL = "https://directyp.org/4/138492b84aae95f0c72c0b9de7e77f02";
const SESSION_KEY = "serieshub-smartlink-opened";

export function SmartlinkBlankArea() {
  useEffect(() => {
    function handleBlankAreaClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;

      // Only clicks directly on an empty page background count.
      // Links, controls, cards, posters, text, and ad placements keep working normally.
      if (!target.matches(".home-hero, .home-content-layout, .detail-hero, .detail-shade, .detail-body")) return;

      try {
        if (window.sessionStorage.getItem(SESSION_KEY) === "1") return;
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // If session storage is blocked, do not interrupt normal site navigation.
        return;
      }

      window.location.assign(SMARTLINK_URL);
    }

    document.addEventListener("click", handleBlankAreaClick);
    return () => document.removeEventListener("click", handleBlankAreaClick);
  }, []);

  return null;
}
