/**
 * Who sells Recall — the one place the site says so.
 *
 * Belgian consumer law (WER XII.6, VI.45) wants the trader's identity, a
 * geographic address, an email and a second contact channel on every page
 * where a family can decide to buy. The footer, /terms and /privacy all read
 * this object, so the day the company details are settled they change in one
 * place and nowhere else.
 *
 * Empty strings render nothing: a line that is not known yet is left out
 * rather than invented. Fill them; never guess them.
 */
export const SELLER = {
  /** The name on the door. */
  tradeName: "Recall",
  /** The person who runs it and answers the mail. */
  operator: "Andy Huizenga",
  /** Registered legal name of the seller, once confirmed by the accountant. */
  legalName: "",
  /** Company / enterprise number (KBO or foreign register). */
  registration: "",
  /** VAT number, once one exists for these sales. */
  vat: "",
  /** Geographic address for the label, the invoice and the footer. */
  address: "",
  /** A second contact channel besides email (WER XII.6). */
  phone: "",
  email: "admin@recall.family",
  /** Where the work is done. */
  region: "Flanders, Belgium",
  regionNl: "Vlaanderen, België",
} as const;

/** True when the registered identity is filled in — the footer says less until then. */
export function sellerIsRegistered(): boolean {
  return Boolean(SELLER.legalName && SELLER.address);
}
