import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { Modal } from './Modal';

function renderModal(overrides: Partial<Parameters<typeof Modal>[0]> = {}) {
  const onClose = vi.fn();
  const utils = render(
    <Modal
      open
      title="确认清空数据"
      description="清空后无法恢复，是否继续？"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            取消
          </Button>
          <Button variant="danger">确认清空</Button>
        </>
      }
      {...overrides}
    />,
  );
  return { onClose, ...utils };
}

describe('Modal', () => {
  it('关闭时不渲染内容', () => {
    renderModal({ open: false });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('打开时渲染可访问的对话框与底部操作', () => {
    renderModal();

    const dialog = screen.getByRole('dialog', { name: '确认清空数据' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription('清空后无法恢复，是否继续？');
    expect(dialog).toHaveFocus();
    expect(screen.getByRole('button', { name: '确认清空' })).toHaveClass('ui-button--danger');
  });

  it('按 Esc、点击遮罩和关闭按钮都会触发 onClose', async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(document.querySelector('.ui-modal__backdrop') as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole('button', { name: '关闭弹窗' }));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('点击对话框内部不会关闭，closeOnBackdrop=false 时点击遮罩也不关闭', async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal({ closeOnBackdrop: false });

    await user.click(screen.getByRole('heading', { name: '确认清空数据' }));
    expect(onClose).not.toHaveBeenCalled();

    await user.click(document.querySelector('.ui-modal__backdrop') as HTMLElement);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('Tab 焦点在对话框内循环', async () => {
    const user = userEvent.setup();
    renderModal();

    const closeButton = screen.getByRole('button', { name: '关闭弹窗' });
    const cancelButton = screen.getByRole('button', { name: '取消' });
    const confirmButton = screen.getByRole('button', { name: '确认清空' });

    await user.tab();
    expect(closeButton).toHaveFocus();
    await user.tab();
    expect(cancelButton).toHaveFocus();
    await user.tab();
    expect(confirmButton).toHaveFocus();
    await user.tab();
    expect(closeButton).toHaveFocus();
  });
});
