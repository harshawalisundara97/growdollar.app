// Form validation for the auth screens. Same rules as before the redesign:
// all fields required, email must contain "@", password ≥ 6 characters,
// passwords must match. Returns { field: message } — empty when valid.

export const MIN_PASSWORD_LENGTH = 6;

export const validateEmail = (email) => {
  const value = (email || '').trim();
  if (!value) return 'Enter your email address.';
  if (!value.includes('@')) return 'Enter a valid email address.';
  return null;
};

export const validateLogin = ({ email, password }) => {
  const errors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!(password || '').trim()) errors.password = 'Enter your password.';
  return errors;
};

export const validateSignup = ({ name, email, password, confirmPassword }) => {
  const errors = {};
  if (!(name || '').trim()) errors.name = 'Enter your name.';
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!(password || '').trim()) errors.password = 'Create a password.';
  else if (password.length < MIN_PASSWORD_LENGTH) errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (!(confirmPassword || '').trim()) errors.confirmPassword = 'Repeat your password.';
  else if ((password || '').trim() !== confirmPassword.trim()) errors.confirmPassword = "Passwords don't match.";
  return errors;
};

export const hasErrors = (errors) => Object.keys(errors).length > 0;
