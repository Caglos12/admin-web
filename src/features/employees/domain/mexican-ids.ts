/**
 * Validación de CURP y RFC en el navegador: mismas reglas que el backend
 * (App\Domain\Employee\ValueObjects\Curp / Rfc) para avisar antes de enviar.
 * El backend sigue siendo la fuente de verdad.
 */

const STATES =
  "AS|BC|BS|CC|CL|CM|CS|CH|DF|DG|GT|GR|HG|JC|MC|MN|MS|NT|NL|OC|PL|QT|QR|SP|SL|SR|TC|TS|TL|VZ|YN|ZS|NE";

export const CURP_PATTERN = new RegExp(
  `^[A-Z][AEIOUX][A-Z]{2}\\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\\d|3[01])[HMX](${STATES})[B-DF-HJ-NP-TV-Z]{3}[A-Z\\d]\\d$`,
);

export const RFC_PATTERN =
  /^[A-ZÑ&]{4}\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[A-Z\d]{2}[A\d]$/;

const DICTIONARY = "0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";

/** Dígito verificador de la CURP (posición 18). */
export function curpCheckDigit(first17: string): number {
  const sum = [...first17.toUpperCase()].reduce(
    (acc, char, index) => acc + DICTIONARY.indexOf(char) * (18 - index),
    0,
  );
  return (10 - (sum % 10)) % 10;
}

/** Fecha de nacimiento (AAAA-MM-DD) codificada en la CURP, o null si no es válida. */
export function curpBirthDate(curp: string): string | null {
  const value = curp.trim().toUpperCase();
  if (!CURP_PATTERN.test(value)) return null;

  // Posición 17: dígito = nació antes del 2000, letra = desde el 2000
  const century = /\d/.test(value[16] ?? "") ? 1900 : 2000;
  const year = century + Number(value.slice(4, 6));
  const month = Number(value.slice(6, 8));
  const day = Number(value.slice(8, 10));

  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day)
    return null;

  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function isValidCurp(curp: string): boolean {
  const value = curp.trim().toUpperCase();
  return (
    curpBirthDate(value) !== null &&
    Number(value[17]) === curpCheckDigit(value.slice(0, 17))
  );
}

export function isValidRfc(rfc: string): boolean {
  return RFC_PATTERN.test(rfc.trim().toUpperCase());
}

/** ¿La fecha AAMMDD del RFC coincide con la fecha de nacimiento (AAAA-MM-DD)? */
export function rfcMatchesBirthDate(rfc: string, birthDate: string): boolean {
  const [year = "", month = "", day = ""] = birthDate.split("-");
  return (
    rfc.trim().toUpperCase().slice(4, 10) === `${year.slice(2)}${month}${day}`
  );
}
