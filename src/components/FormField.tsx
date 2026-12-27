import { cloneElement, type ReactElement } from "react";
import type { FieldError } from "react-hook-form";

interface ControlProps {
  id?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-required"?: boolean;
  "aria-describedby"?: string;
}

export function FormField({
  id,
  label,
  optionalLabel,
  error,
  children,
}: {
  id: string;
  label: string;
  optionalLabel?: string;
  error?: FieldError;
  children: ReactElement<ControlProps>;
}) {
  const errorId = `${id}-error`;

  return (
    <div className="form-field">
      <label className="form-field__label" htmlFor={id}>
        {label}
        {optionalLabel && (
          <span className="form-field__optional">{optionalLabel}</span>
        )}
      </label>
      {cloneElement(children, {
        id,
        className: "form-field__control",
        "aria-required": !optionalLabel,
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="form-field__error">
          {error.message}
        </p>
      )}
    </div>
  );
}
