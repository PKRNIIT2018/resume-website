export const COUNTRIES = {
  SK: { name: "Slovakia", city: "Bratislava", places: /slovak|bratislava|ko[sš]ice/i },
  CZ: { name: "Czechia", city: "Prague", places: /czech|prague|praha|brno|ostrava/i },
  AT: { name: "Austria", city: "Vienna", places: /austria|vienna|wien|linz|graz|salzburg/i },
  PL: { name: "Poland", city: "Warsaw", places: /poland|warsaw|warszawa|krak[oó]w|wroc[lł]aw|pozna[nń]|gda[nń]sk|[lł][oó]d[zź]/i },
  AE: { name: "United Arab Emirates", city: "Dubai", places: /emirates|\buae\b|dubai|abu dhabi|sharjah/i },
} as const;

export type Country = keyof typeof COUNTRIES;
export const isCountry = (value: string): value is Country => Object.hasOwn(COUNTRIES, value);

export const SEARCH_TYPES = { jobs: "Jobs", startups: "Startups", freelance: "Freelance" } as const;
export type SearchType = keyof typeof SEARCH_TYPES;
export const isSearchType = (value: string): value is SearchType => Object.hasOwn(SEARCH_TYPES, value);

/** Slovakia keeps the original name; the others add the country code, such as JOOBLE_API_KEY_CZ. */
export const joobleKeyName = (country: Country) => (country === "SK" ? "JOOBLE_API_KEY" : `JOOBLE_API_KEY_${country}`);
