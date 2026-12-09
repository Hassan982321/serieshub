'use client';

import { useEffect } from "react";

const SMARTLINK_URL = "https://asiafilm.org/4/567c6c62d79c7cd7b417dcc2b43c9dd8";
const SESSION_KEY = "serieshub-smartlink-opened";

// These elements represent real content or intentional controls, not blank space.
const PROTECTED_CLICK_TARGETS = [
  "a", "button", "input", "textarea", "select", "option", "label",
  "img", "video", "audio", "iframe", "svg", "canvas",
  "[role='button']", "[role='link']", "[contenteditable='true']",
  "[data-no-smartlink]", ".poster-card", ".poster-rail",
  ".ad-slot", ".ad-horizontal-wrap", ".home-hero-content",
  ".home-hero-controls", ".detail-content", ".detail-poster",
  ".site-footer a", ".footer-links"
].join(",");

export function SmartlinkBlankArea() {
  useEffect(() => {
    function handleBlankAreaClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;

      // Any genuine blank background/container area across the site can trigger it.
      // Actual text/content, media, posters, advertisements and controls are excluded.
      if (target.closest(PROTECTED_CLICK_TARGETS)) return;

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
