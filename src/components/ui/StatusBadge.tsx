import type { ApplicationStatus } from '../../domain/application';
import { STATUS_TONE } from './statusTone';
import './ui.css';

export interface StatusBadgeProps {
  status: ApplicationStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const tone = STATUS_TONE[status];
  return (
    <span
      className={['ui-status-badge', `ui-status-badge--${tone}`, className ?? '']
        .filter(Boolean)
        .join(' ')}
      data-status={status}
      data-tone={tone}
    >
      <span className="ui-status-badge__dot" aria-hidden="true" />
      {status}
    </span>
  );
}
