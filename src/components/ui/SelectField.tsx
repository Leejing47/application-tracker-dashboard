import { useId } from 'react';
import type { SelectHTMLAttributes } from 'react';
import { Field } from './Field';
import './ui.css';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  id?: string;
  label: string;
  options: SelectOption[];
  placeholder?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  containerClassName?: string;
}

export function SelectField({
  id,
  label,
  options,
  placeholder,
  hint,
  error,
  required,
  containerClassName,
  className,
  ...rest
}: SelectFieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const describedBy = error ? `${controlId}-error` : hint ? `${controlId}-hint` : undefined;

  return (
    <Field
      id={controlId}
      label={label}
      required={required}
      hint={hint}
      error={error}
      className={containerClassName}
    >
      <select
        {...rest}
        id={controlId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={['ui-input', 'ui-select', className ?? ''].filter(Boolean).join(' ')}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
