// Shared form validators for the APEC Visits registration flow.
// Keep these rules in sync with the Laravel rules in ApplicantController::store.

// Letters (any language, incl. Arabic) + marks, separated by spaces, dots, apostrophes or hyphens.
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\s'.\-]*$/u;
const NAME_FORBIDDEN_CHARS = /[^\p{L}\p{M}\s'.\-]/gu;

const EMAIL_PATTERN = /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,}$/;
const PHONE_PATTERN = /^01[0125]\d{8}$/;

// Governorate codes (digits 8-9 of an Egyptian national ID).
const GOVERNORATE_CODES = new Set([
  '01', '02', '03', '04', '11', '12', '13', '14', '15', '16', '17', '18', '19',
  '21', '22', '23', '24', '25', '26', '27', '28', '29', '31', '32', '33', '34', '35', '88',
]);

export const sanitizeName = (value) => value.replace(NAME_FORBIDDEN_CHARS, '').replace(/\s{2,}/g, ' ');
export const sanitizeDigits = (value, maxLength) => value.replace(/\D/g, '').slice(0, maxLength);
export const sanitizeIdOrPassport = (value, maxLength = 20) =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, maxLength);

export function isValidName(value) {
  const name = value.trim();
  return name.length >= 2 && name.length <= 255 && NAME_PATTERN.test(name);
}

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(value.trim());
}

export function isValidPhone(value) {
  return PHONE_PATTERN.test(value.trim());
}

// Applicants must be at least 16 years old on this date (YYYY, month index, day).
export const AGE_CUTOFF_LABEL = '30 December 2026';
const LATEST_BIRTH_DATE = new Date(2010, 11, 30);

// Birth date encoded in an Egyptian national ID (C YYMMDD ...), or null for passports.
export function birthDateFromNationalId(value) {
  const id = String(value || '').trim();
  if (!/^[23]\d{13}$/.test(id)) return null;
  const year = (id[0] === '2' ? 1900 : 2000) + Number(id.slice(1, 3));
  return new Date(year, Number(id.slice(3, 5)) - 1, Number(id.slice(5, 7)));
}

// Only national IDs can be checked: passport numbers carry no birth date.
export function meetsMinimumAge(value) {
  const birth = birthDateFromNationalId(value);
  return !birth || birth <= LATEST_BIRTH_DATE;
}

// Accepts either a valid 14-digit Egyptian National ID (C YYMMDD GG SSSS X)
// or an alphanumeric Passport Number (6-20 chars). All-digit values of 13-15 characters are
// refused as passports because they are almost always a mistyped national ID.
export function isValidNationalId(value) {
  const id = String(value || '').trim().toUpperCase();

  if (/^[23]\d{13}$/.test(id)) {
    const year = (id[0] === '2' ? 1900 : 2000) + Number(id.slice(1, 3));
    const month = Number(id.slice(3, 5));
    const day = Number(id.slice(5, 7));
    const birth = new Date(year, month - 1, day);
    const isRealDate =
      birth.getFullYear() === year && birth.getMonth() === month - 1 && birth.getDate() === day;
    if (!isRealDate || birth > new Date()) return false;

    return GOVERNORATE_CODES.has(id.slice(7, 9));
  }

  return /^[A-Z0-9]{6,20}$/.test(id) && !/^\d{13,15}$/.test(id);
}
