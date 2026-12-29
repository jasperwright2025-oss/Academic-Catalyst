/**
 * Card payments through Selar (29 Dec 2026). Selar takes the card payment and pays out to Simon's
 * mobile money or bank account; nothing is integrated, so the buyer pays on the Selar product page,
 * then enters the Selar order number here and an admin approves the order on /admin/payments,
 * as for mobile money. Mobile money and USDT buyers never go through Selar.
 * Only single purchases are sold this way; monthly plans are not listed on Selar.
 * Prices on Selar are the standard prices in lib/payments/catalog.js; keep both in step.
 */
export const SELAR_PROVIDER = "selar-card";

// Public Selar product pages, by product key. A product without a link shows no card option.
export const SELAR_LINKS = {
  proposal_undergraduate: "",
  proposal_single: "",
  proposal_phd: "",
  data_simulation_undergraduate: "",
  data_simulation_single: "",
  data_simulation_phd: "",
  dissertation_undergraduate: "",
  dissertation_single: "",
  dissertation_phd: "",
};

export const selarLink = (productKey) => SELAR_LINKS[productKey] || "";
export const cardAvailable = (productKey) => Boolean(selarLink(productKey));
