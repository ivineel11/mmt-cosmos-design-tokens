import { getCountries, getCountryCallingCode, type CountryCode } from "libphonenumber-js";

export type { CountryCode };

/** Countries listed first in the picker, India first. */
export const POPULAR: CountryCode[] = ["IN", "AE", "US", "GB", "SG", "SA", "QA", "KW", "OM", "BH", "TH", "MY", "AU", "CA", "NP", "LK"];

export type Country = { code: CountryCode; name: string; dialCode: string };

let groups: { label: string; countries: Country[] }[] | undefined;

/** Build the browser's English option labels and sort order once for all phone fields. */
export function getCountryGroups() {
  if (!groups) {
    const names = new Intl.DisplayNames(["en"], { type: "region" });
    const toCountry = (code: CountryCode): Country => ({ code, name: names.of(code) ?? code, dialCode: `+${getCountryCallingCode(code)}` });
    groups = [
      { label: "Popular", countries: POPULAR.map(toCountry) },
      { label: "All countries", countries: getCountries().map(toCountry).sort((a, b) => a.name.localeCompare(b.name, "en")) },
    ];
  }
  return groups;
}
