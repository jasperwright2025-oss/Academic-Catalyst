"use client";
import { useEffect } from "react";

// Remembers a friend's share code (?ref=ABC123) so it can be sent with sign-up.
// The first code seen wins; it is kept for 30 days in this browser only.
const KEY = "ac_ref";
const KEY_AT = "ac_ref_at";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export default function RefCapture() {
  useEffect(() => {
    try {
      const at = Number(localStorage.getItem(KEY_AT) || 0);
      if (at && Date.now() - at > MAX_AGE_MS) {
        localStorage.removeItem(KEY);
        localStorage.removeItem(KEY_AT);
      }
      const code = (new URLSearchParams(window.location.search).get("ref") || "").trim().toUpperCase();
      if (!/^[A-Z2-9]{6}$/.test(code) || localStorage.getItem(KEY)) return;
      localStorage.setItem(KEY, code);
      localStorage.setItem(KEY_AT, String(Date.now()));
    } catch {
      // storage blocked: no referral
    }
  }, []);
  return null;
}
