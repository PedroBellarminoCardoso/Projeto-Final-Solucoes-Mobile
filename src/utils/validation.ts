const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizeEmail(value: string): string {
  return value.replace(/\s/g, '');
}

export function getEmailError(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Informe seu e-mail.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Digite um e-mail válido (ex.: nome@email.com).';
  }
  return null;
}
