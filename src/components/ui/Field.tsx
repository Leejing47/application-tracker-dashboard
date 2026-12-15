import type { ReactNode } from 'react';
import './ui.css';

export interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}

export function Field({ id, label, required, hint, error, className, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div
      className={['ui-field', error ? 'ui-field--invalid' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      <label
        className={['ui-field__label', required ? 'ui-field__label--required' : '']
          .filter(Boolean)
          .join(' ')}
        htmlFor={id}
      >
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={hintId} className="ui-field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="ui-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
