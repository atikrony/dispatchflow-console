export interface CredentialErrors {
  email?: string;
  password?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Firebase never accepts shorter passwords, so there is no point in asking it. */
const MIN_PASSWORD_LENGTH = 6;

export function validateCredentials(email: string, password: string): CredentialErrors {
  const errors: CredentialErrors = {};
  if (!email.trim()) errors.email = 'Enter your email.';
  else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'Enter a full email address, such as name@example.com.';
  }
  if (!password) errors.password = 'Enter your password.';
  else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Passwords have at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return errors;
}
