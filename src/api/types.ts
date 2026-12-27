import type { Locale } from "@/i18n/config";

export interface SuccessBody<T> {
  success: true;
  data: T;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface ErrorBody {
  message?: string;
  errors?: FieldError[];
}

export interface ExampleContentDto {
  id: number;
  title: string;
  description: string | null;
  imageUrl: string | null;
}

export interface CreateContactRequestBody {
  name: string;
  phone: string;
  email: string;
  message: string;
  consentAccepted: boolean;
  website: string;
  spamToken?: string;
  language: Locale;
  sourcePage: string;
  pageUrl: string;
}
