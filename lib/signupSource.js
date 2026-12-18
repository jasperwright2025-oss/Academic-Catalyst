// Records where a sign-up came from, as a short label sent with the sign_up event:
// "from:<tool>" for /register?from=<tool>, "utm:<campaign>" for a campaign visit
// earlier in the same browser tab, otherwise "none". The campaign label is kept in
// sessionStorage only, so it is cleared when the tab closes.
const OK = /^[a-z0-9-]{1,40}$/i; // short labels only, never an email or free text

export function rememberCampaign(campaign) {
  try {
    if (OK.test(campaign || "")) sessionStorage.setItem("ac_campaign", campaign);
  } catch {}
}

export function signupSource() {
  try {
    const from = new URLSearchParams(window.location.search).get("from") || "";
    if (OK.test(from)) return `from:${from}`;
    const campaign = sessionStorage.getItem("ac_campaign") || "";
    if (OK.test(campaign)) return `utm:${campaign}`;
  } catch {}
  return "none";
}
