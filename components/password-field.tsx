"use client";

import { InputHTMLAttributes, ReactNode, useId, useState } from "react";
import { Icon } from "@/components/icons";

type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  labelEnd?: ReactNode;
  containerClassName?: string;
};

export function PasswordField({
  label,
  labelEnd,
  containerClassName = "",
  className = "",
  id,
  ...inputProps
}: PasswordFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className={containerClassName}>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label className="text-sm font-medium" htmlFor={inputId}>
          {label}
        </label>
        {labelEnd}
      </div>
      <div className="relative">
        <input
          {...inputProps}
          id={inputId}
          className={`input pr-24 ${className}`}
          type={isVisible ? "text" : "password"}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-3 my-auto inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={isVisible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={isVisible}
          onClick={() => setIsVisible((visible) => !visible)}
        >
          <Icon name={isVisible ? "eye-off" : "eye"} className="size-4" />
          {isVisible ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}
