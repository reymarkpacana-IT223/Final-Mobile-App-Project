// Each validator returns an object of { fieldName: 'error message' }.
// An empty object means the form is valid.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Philippine mobile numbers: 09XXXXXXXXX or +639XXXXXXXXX
const PH_PHONE_RE = /^(09|\+639)\d{9}$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email || !email.trim()) errors.email = 'Email is required.';
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'Enter a valid email address.';

  if (!password) errors.password = 'Password is required.';
  return errors;
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = 'Name must be at least 2 characters.';

  if (!email || !email.trim()) errors.email = 'Email is required.';
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'Enter a valid email address.';

  if (!password) errors.password = 'Password is required.';
  else if (password.length < 6) errors.password = 'Password must be at least 6 characters.';
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
    errors.password = 'Password must contain letters and numbers.';

  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';
  return errors;
}

export function validateCheckout({ name, phone, address }) {
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = 'Enter the receiver\'s name.';

  const cleanPhone = (phone || '').replace(/[\s-]/g, '');
  if (!cleanPhone) errors.phone = 'Phone number is required.';
  else if (!PH_PHONE_RE.test(cleanPhone)) errors.phone = 'Use 09XXXXXXXXX or +639XXXXXXXXX.';

  if (!address || address.trim().length < 8)
    errors.address = 'Enter a complete delivery address (at least 8 characters).';
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
