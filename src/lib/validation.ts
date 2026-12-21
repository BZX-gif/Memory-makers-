import type { CheckoutCustomer, CheckoutErrors } from "@/types";

/**
 * Contact form validation — shared by the form UI and /api/contact so the
 * client and server agree on what a valid message is.
 */

export interface ContactFields {
  name: string;
  email: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(fields: ContactFields): ContactErrors {
  const errors: ContactErrors = {};

  const name = fields.name.trim();
  if (name.length < 2) errors.name = "Please add your name.";
  else if (name.length > 120) errors.name = "Name must be 120 characters or fewer.";

  const email = fields.email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) errors.email = "Please add a valid email address.";
  else if (email.length > 254) errors.email = "Email must be 254 characters or fewer.";

  const message = fields.message.trim();
  if (message.length < 10) errors.message = "Please write a slightly longer message (10 characters or more).";
  else if (message.length > 4000) errors.message = "Message must be 4000 characters or fewer.";

  return errors;
}

export function hasContactErrors(errors: ContactErrors) {
  return Object.keys(errors).length > 0;
}

/* ---------------------------------- WhatsApp checkout ------------------- */

export function normalizeIndianMobile(value: string) {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export function isValidIndianMobile(value: string) {
  return /^[6-9]\d{9}$/.test(normalizeIndianMobile(value));
}

export function isValidPinCode(value: string) {
  return /^[1-9]\d{5}$/.test(value.trim());
}

export function validateCheckout(customer: CheckoutCustomer): CheckoutErrors {
  const errors: CheckoutErrors = {};

  if (customer.fullName.trim().length < 2) {
    errors.fullName = "Enter your full name (at least 2 characters).";
  } else if (customer.fullName.length > 80) {
    errors.fullName = "Name must be 80 characters or fewer.";
  }

  if (!isValidIndianMobile(customer.mobile)) {
    errors.mobile = "Enter a valid 10-digit Indian mobile number.";
  }

  if (customer.address.trim().length < 8) {
    errors.address = "Enter your complete delivery address.";
  } else if (customer.address.length > 240) {
    errors.address = "Address must be 240 characters or fewer.";
  }

  if (customer.city.trim().length < 2) {
    errors.city = "Enter your city.";
  }

  if (customer.state.trim().length < 2) {
    errors.state = "Enter your state.";
  }

  if (!isValidPinCode(customer.pinCode)) {
    errors.pinCode = "Enter a valid six-digit PIN code.";
  }

  if (customer.instructions.length > 300) {
    errors.instructions = "Delivery instructions must be 300 characters or fewer.";
  }

  return errors;
}

export function hasCheckoutErrors(errors: CheckoutErrors) {
  return Object.keys(errors).length > 0;
}
