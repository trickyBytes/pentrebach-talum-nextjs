/**
 * Smoobu booking tool settings, taken from the current site's book.html.
 * The account's booking tool is embedded with BookingToolIframe.js; each cottage
 * is an "apartment group" in Smoobu.
 */
export const SMOOBU = {
  account: '368632',
  baseUrl: 'https://login.smoobu.com',
  script: 'https://login.smoobu.com/js/Settings/BookingToolIframe.js',
  /** Smoobu apartment group per cottage, keyed by cottage slug. */
  cottages: {
    llaethdy: 1120369,
    popty: 1120372,
  } as Record<string, number>,
  /** Both cottages, as on the current site's book page. */
  groups: [1120369, 1120372],
};

/** The apartment groups to show on a cottage's page: just that cottage, or both if unknown. */
export function cottageGroups(slug: string): number[] {
  const g = SMOOBU.cottages[slug];
  return g ? [g] : SMOOBU.groups;
}

/** URL that BookingToolIframe.initialize() fetches the iframe markup from. */
export function smoobuUrl(groups: number[] = SMOOBU.groups) {
  const q = groups.map((g) => `apartmentGroups[]=${g}`).join('&');
  return `${SMOOBU.baseUrl}/en/booking-tool/iframe/${SMOOBU.account}?${q}`;
}
