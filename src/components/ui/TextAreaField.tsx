import { useId } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import { Field } from './Field';
import './ui.css';

export interface TextAreaFieldProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'id'
> {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  containerClassName?: string;
}

export function TextAreaField({
  id,
  label,
  hint,
  error,
  required,
  containerClassName,
  className,
  rows = 4,
  ...rest
}: TextAreaFieldProps) {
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
      <textarea
        {...rest}
        id={controlId}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={['ui-input', 'ui-textarea', className ?? ''].filter(Boolean).join(' ')}
      />
    </Field>
  );
}
