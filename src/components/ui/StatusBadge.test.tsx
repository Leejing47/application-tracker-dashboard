import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { APPLICATION_STATUSES } from '../../domain/application';
import { StatusBadge } from './StatusBadge';
import { STATUS_TONE } from './statusTone';

describe('StatusBadge', () => {
  it.each([
    ['待投递', 'pending'],
    ['已投递', 'applied'],
    ['笔试', 'written'],
    ['面试', 'interview'],
    ['Offer', 'offer'],
    ['已拒绝', 'rejected'],
    ['已撤回', 'withdrawn'],
  ] as const)('%s 使用 %s 语义色', (status, tone) => {
    render(<StatusBadge status={status} />);

    const badge = screen.getByText(status);
    expect(badge).toHaveAttribute('data-status', status);
    expect(badge).toHaveAttribute('data-tone', tone);
    expect(badge).toHaveClass(`ui-status-badge--${tone}`);
  });

  it('覆盖全部状态枚举，没有遗漏映射', () => {
    expect(Object.keys(STATUS_TONE).sort()).toEqual([...APPLICATION_STATUSES].sort());

    render(
      <>
        {APPLICATION_STATUSES.map((status) => (
          <StatusBadge key={status} status={status} className="extra" />
        ))}
      </>,
    );

    expect(screen.getAllByText(/./, { selector: '.ui-status-badge' })).toHaveLength(
      APPLICATION_STATUSES.length,
    );
  });
});
