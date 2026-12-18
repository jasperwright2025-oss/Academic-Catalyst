"use client";
import { useEffect } from "react";
import { track } from "@vercel/analytics";
import { rememberCampaign } from "@/lib/signupSource";

// Sends one "utm_landing" event per campaign per browser session, so weekly
// visits can be counted by utm_campaign without Web Analytics Plus.
//
// Fix (6 Dec 2026): the Analytics script loads inside a Suspense boundary, so on a
// first visit this effect ran before window.va existed and track() dropped the event
// silently. No utm_landing was recorded from 12 Nov to 6 Dec. We now create the same
// queue the script creates (window.va pushing to window.vaq); the script sends the
// queued event once it loads.
export default function UtmTracker() {
  useEffect(() => {
    try {
      const p = new URLSearchParams(window.location.search);
      const campaign = p.get("utm_campaign");
      if (!campaign) return;
      rememberCampaign(campaign);
      const key = "ac_utm_" + campaign;
      if (sessionStorage.getItem(key)) return;
      if (!window.va) {
        window.va = function va(...params) {
          (window.vaq = window.vaq || []).push(params);
        };
      }
      track("utm_landing", {
        campaign: campaign.slice(0, 60),
        source: (p.get("utm_source") || "none").slice(0, 60),
      });
      sessionStorage.setItem(key, "1");
    } catch (e) {}
  }, []);
  return null;
}
