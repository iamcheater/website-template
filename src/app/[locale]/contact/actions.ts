"use server";

import { headers } from "next/headers";
import { hasLocale } from "next-intl";
import { ApiError } from "@/api/client";
import { HTTP_STATUS } from "@/api/constants";
import { createContactRequest } from "@/api/contact-requests";
import type { CreateContactRequestBody, FieldError } from "@/api/types";
import { DEFAULT_LOCALE, LOCALES } from "@/i18n/config";
import {
  FORWARDED_FOR_HEADER,
  FORWARDED_FOR_SEPARATOR,
  PATHNAMES,
} from "@/lib/constants";
import { absoluteUrl } from "@/lib/site-url";
import { CONTACT_RESULT, CONTACT_SOURCE_PAGE } from "./constants";

export type ContactFormValues = Omit<
  CreateContactRequestBody,
  "sourcePage" | "pageUrl"
>;

export type ContactResult =
  | { status: typeof CONTACT_RESULT.SENT }
  | {
      status: typeof CONTACT_RESULT.INVALID;
      message: string;
      fieldErrors: readonly FieldError[];
    }
  | { status: typeof CONTACT_RESULT.FAILED };

const visitorIp = async (): Promise<string | undefined> =>
  (await headers())
    .get(FORWARDED_FOR_HEADER)
    ?.split(FORWARDED_FOR_SEPARATOR)[0]
    .trim();

export async function submitContactForm(
  values: ContactFormValues,
): Promise<ContactResult> {
  const language = hasLocale(LOCALES, values.language)
    ? values.language
    : DEFAULT_LOCALE;

  try {
    await createContactRequest(
      {
        name: values.name,
        phone: values.phone,
        email: values.email,
        message: values.message,
        consentAccepted: values.consentAccepted,
        website: values.website,
        spamToken: values.spamToken,
        language,
        sourcePage: CONTACT_SOURCE_PAGE,
        pageUrl: absoluteUrl(PATHNAMES.CONTACT, language),
      },
      await visitorIp(),
    );
    return { status: CONTACT_RESULT.SENT };
  } catch (error) {
    if (error instanceof ApiError && error.status === HTTP_STATUS.BAD_REQUEST) {
      return {
        status: CONTACT_RESULT.INVALID,
        message: error.message,
        fieldErrors: error.fieldErrors,
      };
    }

    console.error(error);
    return { status: CONTACT_RESULT.FAILED };
  }
}
