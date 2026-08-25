const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates registration input.
 * Returns { valid: boolean, errors: { field: message } }
 */
export function validateRegister({ name, email, password }) {
  const errors = {};

  if (!name || typeof name !== "string" || name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  if (!email || typeof email !== "string" || !EMAIL_RE.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!password || typeof password !== "string" || password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = "Password must include at least one letter and one number.";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateLogin({ email, password }) {
  const errors = {};

  if (!email || typeof email !== "string" || !EMAIL_RE.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!password || typeof password !== "string" || password.length === 0) {
    errors.password = "Password is required.";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
