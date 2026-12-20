// Facts the app pages need that aren't per restaurant. DRAFT: confirm with the
// solicitor before these pages are linked from a store listing (see the loyalty app
// repo, store/legal/README.md).
export const MENUDOCK = {
  name: "MenuDock",
  legalName: "[MenuDock legal entity name]",
  address: "[MenuDock registered address]",
};
export const ORDER_RECORD_YEARS = 6; // tax / accounting records, to be confirmed
export const MANUAL_DELETION_DAYS = 30;
export const TRANSFER_MECHANISM = "[transfer mechanism, e.g. the UK Extension to the EU-US Data Privacy Framework]";
export const LAST_UPDATED = "[date]";

// What a page says about a restaurant, from its MenuDock record (restaurants/{id}).
// Optional `legal.entityName` / `legal.supportEmail` override the trading name and
// contact email.
export function restaurantFacts(r) {
  const legal = r.legal || {};
  const contact = r.contact || {};
  const rate = Number(r.loyalty?.pointsPerPound ?? 1);
  return {
    name: r.name,
    slug: r.slug,
    legalName: legal.entityName || r.name,
    address: r.address?.formatted || r.ordering?.collectionAddress || "",
    email: legal.supportEmail || contact.email || "",
    phone: contact.phone || "",
    instagram: contact.instagram || "",
    logoUrl: r.theme?.logoUrl || "",
    primary: r.theme?.colors?.primary || "",
    pointsPerPound: Number.isFinite(rate) && rate > 0 ? rate : 1,
  };
}
