import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SelectField } from './SelectField';
import { TextAreaField } from './TextAreaField';
import { TextField } from './TextField';

describe('TextField', () => {
  it('通过 label 关联输入框，并支持受控输入', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TextField label="公司名称" required onChange={onChange} />);

    const input = screen.getByLabelText('公司名称');
    expect(input).toBeRequired();
    expect(input).not.toHaveAttribute('aria-invalid');
    // 必填星号由 CSS 伪元素绘制，不进入可访问名称
    expect(screen.getByText('公司名称')).toHaveClass('ui-field__label--required');

    await user.type(input, '星河');
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('展示提示，并在错误时切换到错误文案与 aria-invalid', () => {
    const { rerender } = render(
      <TextField label="岗位名称" hint="最多 50 字" value="" onChange={() => {}} />,
    );

    const input = screen.getByLabelText('岗位名称');
    const hint = screen.getByText('最多 50 字');
    expect(input).toHaveAttribute('aria-describedby', hint.id);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    rerender(
      <TextField
        label="岗位名称"
        hint="最多 50 字"
        error="岗位名称不能为空"
        value=""
        onChange={() => {}}
      />,
    );

    expect(input).toHaveAttribute('aria-invalid', 'true');
    const error = screen.getByRole('alert');
    expect(error).toHaveTextContent('岗位名称不能为空');
    expect(input).toHaveAttribute('aria-describedby', error.id);
    expect(screen.queryByText('最多 50 字')).not.toBeInTheDocument();
  });
});

describe('TextAreaField 与 SelectField', () => {
  it('多行备注输入通过 label 访问', async () => {
    const user = userEvent.setup();
    render(<TextAreaField label="备注" hint="可填写面试准备或跟进要点" />);

    const textarea = screen.getByLabelText('备注');
    expect(textarea.tagName).toBe('TEXTAREA');
    expect(textarea).toHaveAttribute('rows', '4');
    await user.type(textarea, '准备项目介绍');
    expect(textarea).toHaveValue('准备项目介绍');
  });

  it('下拉选择渲染选项、占位项并触发变更', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <SelectField
        label="投递状态"
        placeholder="请选择状态"
        value="待投递"
        onChange={onChange}
        options={[
          { value: '待投递', label: '待投递' },
          { value: '已投递', label: '已投递' },
          { value: 'Offer', label: 'Offer', disabled: true },
        ]}
      />,
    );

    const select = screen.getByLabelText('投递状态');
    expect(select).toHaveValue('待投递');
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByRole('option', { name: '请选择状态' })).toBeDisabled();
    expect(screen.getByRole('option', { name: 'Offer' })).toBeDisabled();

    await user.selectOptions(select, '已投递');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('SelectField 在错误态展示错误信息', () => {
    render(
      <SelectField
        label="投递状态"
        value=""
        onChange={() => {}}
        error="请选择投递状态"
        options={[{ value: '待投递', label: '待投递' }]}
      />,
    );

    const select = screen.getByLabelText('投递状态');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('请选择投递状态');
  });
});
