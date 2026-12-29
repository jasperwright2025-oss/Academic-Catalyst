/**
 * Card payments through Selar (29 Dec 2026). Selar takes the card payment and pays out to Simon's
 * mobile money or bank account; nothing is integrated, so the buyer pays on the Selar product page,
 * then enters the Selar order number here and an admin approves the order on /admin/payments,
 * as for mobile money. Mobile money and USDT buyers never go through Selar.
 * Only single purchases are sold this way; monthly plans are not listed on Selar.
 * Selar lists in UGX at the /pricing UGX prices (buyers can switch to USD there); keep both in step.
 * The store passes Selar's transaction charge to the buyer, so the full price reaches us.
 */
export const SELAR_PROVIDER = "selar-card";

// Public Selar product pages, by product key. A product without a link shows no card option.
export const SELAR_LINKS = {
  proposal_undergraduate: "https://selar.com/59w1a9981q",
  proposal_single: "https://selar.com/z7525201dv",
  proposal_phd: "https://selar.com/9g194y91kp",
  data_simulation_undergraduate: "https://selar.com/7y59990o81",
  data_simulation_single: "https://selar.com/6130b79q13",
  data_simulation_phd: "https://selar.com/t11114978y",
  dissertation_undergraduate: "https://selar.com/9169n6ec4a",
  dissertation_single: "", // above Selar's UGX 2,000,000 price limit; Selar support can raise it (29 Dec 2026)
  dissertation_phd: "", // above Selar's UGX 2,000,000 price limit
};

export const selarLink = (productKey) => SELAR_LINKS[productKey] || "";
export const cardAvailable = (productKey) => Boolean(selarLink(productKey));
