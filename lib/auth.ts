// Form validators (guest checkout — no accounts).

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

// Pakistani mobile: 03XXXXXXXXX (11 digits)
export function isValidPkPhone(phone: string): boolean {
  return /^03\d{9}$/.test(phone.replace(/[\s-]/g, ''));
}
