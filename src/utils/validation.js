/**
 * Pure validation helpers for authentication and service request forms.
 * Keeps validation logic cleanly decoupled from UI components.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;

/**
 * Normalizes phone input by stripping spaces, dashes, and leading +91.
 */
export function normalizePhone(phone = '') {
  return phone.replace(/[\s\-()]/g, '').replace(/^\+91/, '');
}

/**
 * Evaluates password strength on a 0–4 scale.
 */
export function evaluatePasswordStrength(password = '') {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const labels = ['Too weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
  return {
    score,
    label: password.length === 0 ? '' : labels[score],
  };
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  if (!email?.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
}

export function validateUserSignupForm({ name, email, phone, password, confirmPassword }) {
  const errors = {};

  if (!name?.trim() || name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  if (!email?.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  const cleanedPhone = normalizePhone(phone);
  if (!cleanedPhone) {
    errors.phone = 'Mobile number is required.';
  } else if (!PHONE_REGEX.test(cleanedPhone)) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 8) {
    errors.password = 'Use at least 8 characters.';
  } else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
    errors.password = 'Include at least one letter and one number.';
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateTechnicianSignupForm({
  name,
  email,
  phone,
  workshopName,
  specialization,
  experience,
  serviceRadius,
  password,
  confirmPassword,
}) {
  const errors = validateUserSignupForm({ name, email, phone, password, confirmPassword });

  if (!workshopName?.trim() || workshopName.trim().length < 2) {
    errors.workshopName = 'Workshop or business name is required.';
  }

  if (!specialization) {
    errors.specialization = 'Select your primary specialization.';
  }

  const expNum = Number(experience);
  if (experience === '' || Number.isNaN(expNum) || expNum < 0 || expNum > 50) {
    errors.experience = 'Enter years of experience (0–50).';
  }

  const radiusNum = Number(serviceRadius);
  if (!serviceRadius || Number.isNaN(radiusNum) || radiusNum < 1 || radiusNum > 50) {
    errors.serviceRadius = 'Service radius must be between 1 and 50 km.';
  }

  return errors;
}

export function validateServiceRequestForm({ vehicleType, issueType, location, contactPhone }) {
  const errors = {};

  if (!vehicleType) {
    errors.vehicleType = 'Please choose a vehicle type.';
  }

  if (!issueType) {
    errors.issueType = 'Select the puncture issue.';
  }

  if (!location?.trim() || location.trim().length < 6) {
    errors.location = 'Provide a clear street address or landmark.';
  }

  const cleanedPhone = normalizePhone(contactPhone);
  if (!cleanedPhone) {
    errors.contactPhone = 'Contact number is required for the technician.';
  } else if (!PHONE_REGEX.test(cleanedPhone)) {
    errors.contactPhone = 'Enter a valid 10-digit mobile number.';
  }

  return errors;
}
