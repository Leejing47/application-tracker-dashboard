import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('渲染文案并响应点击', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>保存投递</Button>);

    const button = screen.getByRole('button', { name: '保存投递' });
    expect(button).toHaveClass('ui-button', 'ui-button--primary', 'ui-button--md');

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('disabled 时不可点击', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button variant="secondary" size="sm" disabled onClick={onClick}>
        编辑
      </Button>,
    );

    const button = screen.getByRole('button', { name: '编辑' });
    expect(button).toHaveClass('ui-button--secondary', 'ui-button--sm');
    expect(button).toBeDisabled();

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading 时禁用并通过 aria-busy 反馈状态', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        保存中
      </Button>,
    );

    const button = screen.getByRole('button', { name: '保存中' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
