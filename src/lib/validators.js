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

// 14 digits: C YYMMDD GG SSSS X  (C = 2 for 1900s, 3 for 2000s)
export function isValidNationalId(value) {
  const id = value.trim();
  if (!/^[23]\d{13}$/.test(id)) return false;

  const year = (id[0] === '2' ? 1900 : 2000) + Number(id.slice(1, 3));
  const month = Number(id.slice(3, 5));
  const day = Number(id.slice(5, 7));
  const birth = new Date(year, month - 1, day);
  const isRealDate =
    birth.getFullYear() === year && birth.getMonth() === month - 1 && birth.getDate() === day;
  if (!isRealDate || birth > new Date()) return false;

  return GOVERNORATE_CODES.has(id.slice(7, 9));
}
