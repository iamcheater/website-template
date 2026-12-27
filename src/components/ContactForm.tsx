"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { FIELD_LIMITS } from "@/api/constants";
import { submitContactForm } from "@/app/[locale]/contact/actions";
import {
  CONTACT_FIELDS,
  CONTACT_RESULT,
  type ContactField,
} from "@/app/[locale]/contact/constants";
import { EMAIL_PATTERN } from "@/lib/constants";
import { FormField } from "./FormField";
import { SpamCheck } from "./SpamCheck";
import { CONTACT_MESSAGE_ROWS, TURNSTILE_SITE_KEY } from "./constants";

interface ContactFormFields {
  name: string;
  phone: string;
  email: string;
  message: string;
  consentAccepted: boolean;
  website: string;
}

const isContactField = (field: string): field is ContactField =>
  CONTACT_FIELDS.some((known) => known === field);

export function ContactForm() {
  const t = useTranslations("contact");
  const locale = useLocale();

  const [isSent, setIsSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [spamToken, setSpamToken] = useState<string>();
  const [attempt, setAttempt] = useState(0);

  const { register, handleSubmit, setError, formState } =
    useForm<ContactFormFields>({
      mode: "onTouched",
      defaultValues: {
        name: "",
        phone: "",
        email: "",
        message: "",
        consentAccepted: false,
        website: "",
      },
    });
  const { errors, isSubmitting } = formState;

  const failWith = (message: string) => {
    setFormError(message);
    setSpamToken(undefined);
    setAttempt((count) => count + 1);
  };

  const onSubmit = async (fields: ContactFormFields) => {
    setFormError(null);

    try {
      const result = await submitContactForm({
        ...fields,
        spamToken,
        language: locale,
      });

      if (result.status === CONTACT_RESULT.SENT) {
        setIsSent(true);
        return;
      }

      if (result.status === CONTACT_RESULT.FAILED) {
        failWith(t("failed"));
        return;
      }

      const fieldErrors = result.fieldErrors.filter(({ field }) =>
        isContactField(field),
      );
      for (const { field, message } of fieldErrors) {
        if (isContactField(field)) setError(field, { message });
      }
      failWith(fieldErrors.length > 0 ? t("checkFields") : result.message);
    } catch {
      failWith(t("failed"));
    }
  };

  if (isSent) {
    return (
      <div className="contact-form contact-form--sent" role="status">
        <h2>{t("sentTitle")}</h2>
        <p>{t("sentDescription")}</p>
      </div>
    );
  }

  return (
    <form
      className="contact-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <FormField id="contact-name" label={t("name")} error={errors.name}>
        <input
          autoComplete="name"
          maxLength={FIELD_LIMITS.contactNameMax}
          {...register("name", {
            required: t("required"),
            validate: (value) => Boolean(value.trim()) || t("required"),
          })}
        />
      </FormField>

      <FormField id="contact-phone" label={t("phone")} error={errors.phone}>
        <input
          type="tel"
          autoComplete="tel"
          {...register("phone", { required: t("required") })}
        />
      </FormField>

      <FormField
        id="contact-email"
        label={t("email")}
        error={errors.email}
        optionalLabel={t("optional")}
      >
        <input
          type="email"
          autoComplete="email"
          {...register("email", {
            setValueAs: (value: string) => value.trim(),
            pattern: { value: EMAIL_PATTERN, message: t("invalidEmail") },
          })}
        />
      </FormField>

      <FormField
        id="contact-message"
        label={t("message")}
        error={errors.message}
      >
        <textarea
          rows={CONTACT_MESSAGE_ROWS}
          maxLength={FIELD_LIMITS.contactMessageMax}
          {...register("message", {
            required: t("required"),
            validate: (value) => Boolean(value.trim()) || t("required"),
          })}
        />
      </FormField>

      <div className="contact-form__trap" aria-hidden>
        <label>
          {t("website")}
          <input tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>

      <div className="form-field">
        <label className="form-field__consent">
          <input
            type="checkbox"
            aria-invalid={Boolean(errors.consentAccepted)}
            aria-describedby={
              errors.consentAccepted ? "contact-consent-error" : undefined
            }
            {...register("consentAccepted", { required: t("consentRequired") })}
          />
          {t("consent")}
        </label>
        {errors.consentAccepted && (
          <p id="contact-consent-error" className="form-field__error">
            {errors.consentAccepted.message}
          </p>
        )}
      </div>

      {TURNSTILE_SITE_KEY && (
        <SpamCheck
          key={attempt}
          siteKey={TURNSTILE_SITE_KEY}
          onToken={setSpamToken}
          onUnavailable={() => setFormError(t("spamCheckUnavailable"))}
        />
      )}

      {formError && (
        <p className="contact-form__error" role="alert">
          {formError}
        </p>
      )}

      <button
        type="submit"
        className="button button--primary"
        disabled={isSubmitting || Boolean(TURNSTILE_SITE_KEY && !spamToken)}
        aria-busy={isSubmitting}
      >
        {isSubmitting ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
