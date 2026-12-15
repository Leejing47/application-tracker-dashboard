import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import { Field } from './Field';
import './ui.css';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'size'> {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  containerClassName?: string;
}

export function TextField({
  id,
  label,
  hint,
  error,
  required,
  containerClassName,
  className,
  ...rest
}: TextFieldProps) {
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
      <input
        {...rest}
        id={controlId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={['ui-input', className ?? ''].filter(Boolean).join(' ')}
      />
    </Field>
  );
}
