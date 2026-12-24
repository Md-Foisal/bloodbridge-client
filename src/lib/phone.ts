// an optional phone: a leading + and 8 to 15 digits (the international range), spaces and dashes allowed
export function cleanPhone(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export function phoneError(value: string) {
  const v = cleanPhone(value);
  if (!v) return null;
  const digits = v.replace(/\D/g, "").length;
  if (!/^\+?[0-9][0-9 -]*[0-9]$/.test(v) || digits < 8 || digits > 15) return "Phone must look like +880 1712 345678";
  return null;
}
