import type { ReactNode } from 'react';
import './ui.css';

export type NoticeTone = 'success' | 'error' | 'info' | 'warning';

export interface InlineNoticeProps {
  tone?: NoticeTone;
  title?: string;
  children: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export function InlineNotice({
  tone = 'info',
  title,
  children,
  onDismiss,
  className,
}: InlineNoticeProps) {
  return (
    <div
      className={['ui-notice', `ui-notice--${tone}`, className ?? ''].filter(Boolean).join(' ')}
      role={tone === 'error' ? 'alert' : 'status'}
      data-tone={tone}
    >
      <div className="ui-notice__content">
        {title && <p className="ui-notice__title">{title}</p>}
        <div className="ui-notice__body">{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="ui-notice__dismiss"
          onClick={onDismiss}
          aria-label="关闭提示"
        >
          ×
        </button>
      )}
    </div>
  );
}
