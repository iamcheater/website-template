import { send } from "./client";
import type { CreateContactRequestBody } from "./types";

export const createContactRequest = (
  body: CreateContactRequestBody,
  visitorIp: string | undefined,
) =>
  send<void>("/contact-requests", body, { locale: body.language, visitorIp });
