export const CONTACT_SOURCE_PAGE = "contact";

export const CONTACT_RESULT = {
  SENT: "sent",
  INVALID: "invalid",
  FAILED: "failed",
} as const;

export const CONTACT_FIELDS = ["name", "phone", "email", "message"] as const;

export type ContactField = (typeof CONTACT_FIELDS)[number];
