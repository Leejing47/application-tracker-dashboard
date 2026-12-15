import { describe, expect, it } from 'vitest';
import { localDateString } from '../../domain/applicationValidation';
import {
  applyStatusChange,
  EMPTY_APPLICATION_FORM,
  formatUpdatedAt,
  isApplicationFormValues,
  normalizeFormValues,
} from './applicationFormModel';

describe('applicationFormModel', () => {
  it('normalizeFormValues 清理首尾空格，并按状态清理日期', () => {
    const pending = normalizeFormValues({
      ...EMPTY_APPLICATION_FORM,
      company: ' 星河科技 ',
      position: ' 前端开发实习生 ',
      city: ' 上海 ',
      source: ' 内推 ',
      jobUrl: ' https://example.com/job ',
      notes: ' 备注 ',
      appliedAt: '2026-12-01',
      nextActionAt: '2026-12-20',
    });
    expect(pending).toEqual({
      company: '星河科技',
      position: '前端开发实习生',
      city: '上海',
      source: '内推',
      jobUrl: 'https://example.com/job',
      notes: '备注',
      status: '待投递',
      appliedAt: '',
      nextActionAt: '2026-12-20',
    });

    const terminal = normalizeFormValues({
      ...EMPTY_APPLICATION_FORM,
      company: '星河科技',
      position: '前端开发实习生',
      status: 'Offer',
      appliedAt: '2026-12-01',
      nextActionAt: '2026-12-20',
    });
    expect(terminal.nextActionAt).toBe('');
    expect(terminal.appliedAt).toBe('2026-12-01');
  });

  it('applyStatusChange 在进入非待投递状态时补当天日期，进入终态时清空下一步日期', () => {
    const today = localDateString();
    const pending = { ...EMPTY_APPLICATION_FORM, nextActionAt: '2026-12-20' };

    const applied = applyStatusChange(pending, '已投递');
    expect(applied.appliedAt).toBe(today);
    expect(applied.nextActionAt).toBe('2026-12-20');

    const offer = applyStatusChange(applied, 'Offer');
    expect(offer.appliedAt).toBe(today);
    expect(offer.nextActionAt).toBe('');

    const backToPending = applyStatusChange(applied, '待投递');
    expect(backToPending.appliedAt).toBe('');
  });

  it('isApplicationFormValues 拒绝缺失字段或非法状态', () => {
    expect(isApplicationFormValues(null)).toBe(false);
    expect(isApplicationFormValues({})).toBe(false);
    expect(isApplicationFormValues({ ...EMPTY_APPLICATION_FORM, status: '未知状态' })).toBe(false);
    expect(isApplicationFormValues({ ...EMPTY_APPLICATION_FORM, notes: 1 })).toBe(false);
    expect(isApplicationFormValues({ ...EMPTY_APPLICATION_FORM })).toBe(true);
  });

  it('formatUpdatedAt 输出本地日期时间，非法值原样返回', () => {
    expect(formatUpdatedAt('2026-12-15T08:05:00.000Z')).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
    expect(formatUpdatedAt('not-a-date')).toBe('not-a-date');
  });
});
