import {
  parsePhoneNumberFromString,
  isSupportedCountry,
  type CountryCode,
} from 'libphonenumber-js/max';

/** International input overrides the selector; national input uses the selected country. */
export function parseContactPhone(value: string, country = 'IT') {
  if (!isSupportedCountry(country)) return undefined;
  const input = value.trim().replace(/^00/, '+');
  // Do not silently extract digits from text or discard extensions.
  if (!/^[+\d\s().-]+$/.test(input)) return undefined;
  const phone = parsePhoneNumberFromString(input, {
    defaultCountry: country as CountryCode,
    extract: false,
  });
  return phone?.isValid() && phone.country ? phone : undefined;
}
