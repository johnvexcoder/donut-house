"use client";

import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes, useId } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightIcon, className, id: providedId, ...props }, ref) => {
    const generatedId = useId();
    const id = providedId ?? generatedId;
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted">{leftIcon}</div>}
          <input
            ref={ref}
            id={id}
            className={cn(
              "w-full rounded-xl border bg-surface text-foreground placeholder:text-muted transition-all duration-200",
              "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "hover:border-border/80",
              leftIcon ? "pl-10" : "px-4",
              rightIcon ? "pr-10" : "pr-4",
              "py-2.5",
              error && "border-error focus:ring-error/50",
              !error && "border-border",
            )}
            aria-invalid={error ? "true" : "false"}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            {...props}
          />
          {rightIcon && <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-muted">{rightIcon}</div>}
        </div>
        {error && <p id={errorId} className="mt-1.5 text-sm text-error" role="alert">{error}</p>}
        {hint && !error && <p id={hintId} className="mt-1.5 text-sm text-muted">{hint}</p>}
      </div>
    );
  },
);

Input.displayName = "Input";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className, id: providedId, ...props }, ref) => {
    const generatedId = useId();
    const id = providedId ?? generatedId;
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          className={cn(
            "w-full rounded-xl border bg-surface text-foreground placeholder:text-muted transition-all duration-200",
            "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            "hover:border-border/80",
            "px-4 py-3",
            error && "border-error focus:ring-error/50",
            !error && "border-border",
          )}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          {...props}
        />
        {error && <p id={errorId} className="mt-1.5 text-sm text-error" role="alert">{error}</p>}
        {hint && !error && <p id={hintId} className="mt-1.5 text-sm text-muted">{hint}</p>}
      </div>
    );
  },
);

Textarea.displayName = "Textarea";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, options, placeholder, className, id: providedId, ...props }, ref) => {
    const generatedId = useId();
    const id = providedId ?? generatedId;
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={id}
          className={cn(
            "w-full rounded-xl border bg-surface text-foreground transition-all duration-200 appearance-none",
            "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-transparent",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            "hover:border-border/80",
            "px-4 py-2.5 pr-10",
            error && "border-error focus:ring-error/50",
            !error && "border-border",
          )}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          {...props}
        >
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p id={errorId} className="mt-1.5 text-sm text-error" role="alert">{error}</p>}
        {hint && !error && <p id={hintId} className="mt-1.5 text-sm text-muted">{hint}</p>}
      </div>
    );
  },
);

Select.displayName = "Select";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  description?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, className, id: providedId, ...props }, ref) => {
    const generatedId = useId();
    const id = providedId ?? generatedId;

    return (
      <label className={cn("flex items-start gap-3 cursor-pointer", className)}>
        <input
          ref={ref}
          type="checkbox"
          id={id}
          className={cn(
            "mt-0.5 h-4 w-4 rounded border-border text-accent",
            "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            "transition-colors",
          )}
          {...props}
        />
        <div>
          <span className="block text-sm font-medium text-foreground">{label}</span>
          {description && <span className="block text-sm text-muted">{description}</span>}
        </div>
      </label>
    );
  },
);

Checkbox.displayName = "Checkbox";

export interface RadioGroupProps {
  name: string;
  options: { value: string; label: string; description?: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  orientation?: "horizontal" | "vertical";
}

export const RadioGroup = ({ name, options, value, onChange, className, orientation = "vertical" }: RadioGroupProps) => {
  return (
    <fieldset className={cn("space-y-3", orientation === "horizontal" && "flex flex-wrap gap-4", className)}>
      {options.map((opt) => (
        <label key={opt.value} className={cn("flex items-center gap-3 cursor-pointer", orientation === "horizontal" && "items-center")}>
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
            className={cn(
              "h-4 w-4 rounded-full border-border text-accent",
              "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2",
              "disabled:opacity-50 disabled:cursor-not-allowed",
            )}
          />
          <div>
            <span className="block text-sm font-medium text-foreground">{opt.label}</span>
            {opt.description && <span className="block text-sm text-muted">{opt.description}</span>}
          </div>
        </label>
      ))}
    </fieldset>
  );
};