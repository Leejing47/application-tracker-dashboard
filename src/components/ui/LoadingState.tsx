import './ui.css';

export interface LoadingStateProps {
  label?: string;
  className?: string;
}

export function LoadingState({ label = '正在加载…', className }: LoadingStateProps) {
  return (
    <div
      className={['ui-loading', className ?? ''].filter(Boolean).join(' ')}
      role="status"
      aria-live="polite"
    >
      <span className="ui-loading__spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
