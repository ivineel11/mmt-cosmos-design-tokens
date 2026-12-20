import { getCountries, getCountryCallingCode, type CountryCode } from "libphonenumber-js";

export type { CountryCode };

/** Countries listed first in the picker, India first. */
export const POPULAR: CountryCode[] = ["IN", "AE", "US", "GB", "SG", "SA", "QA", "KW", "OM", "BH", "TH", "MY", "AU", "CA", "NP", "LK"];

const names = new Intl.DisplayNames(["en"], { type: "region" });

export type Country = { code: CountryCode; name: string; dialCode: string };

const toCountry = (code: CountryCode): Country => ({ code, name: names.of(code) ?? code, dialCode: `+${getCountryCallingCode(code)}` });

/** Every country with a dialling code, A to Z by English name. */
export const ALL_COUNTRIES: Country[] = getCountries()
  .map(toCountry)
  .sort((a, b) => a.name.localeCompare(b.name));

export const POPULAR_COUNTRIES: Country[] = POPULAR.map(toCountry);

export const countryOf = (code: CountryCode): Country => toCountry(code);
