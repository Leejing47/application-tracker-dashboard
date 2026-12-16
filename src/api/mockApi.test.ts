import { beforeEach, describe, expect, it } from 'vitest';
import { mockApi } from './mockApi';

const emptyPendingInput = {
  company: '回归测试公司',
  position: '前端实习生',
  city: '',
  source: '',
  jobUrl: '',
  appliedAt: '',
  status: '待投递' as const,
  nextActionAt: '',
  notes: '',
};

beforeEach(() => {
  localStorage.clear();
});

describe('待投递记录日期归一化', () => {
  it.each(['not-a-date', '2099-12-31'])(
    '创建时忽略非法或未来的 appliedAt：%s',
    async (appliedAt) => {
      const created = await mockApi.createApplication({
        ...emptyPendingInput,
        appliedAt,
      });

      expect(created.appliedAt).toBe('');
      const stored = JSON.parse(localStorage.getItem('jobtrack.applications.v1') ?? '[]');
      const savedRecord = stored.find((item: { id: string }) => item.id === created.id);
      expect(savedRecord.appliedAt).toBe('');
    },
  );

  it('更新待投递记录时也清空传入的非法 appliedAt', async () => {
    const created = await mockApi.createApplication(emptyPendingInput);

    const updated = await mockApi.updateApplication(created.id, {
      appliedAt: 'not-a-date',
    });

    expect(updated.appliedAt).toBe('');
    const stored = JSON.parse(localStorage.getItem('jobtrack.applications.v1') ?? '[]');
    expect(stored[0].appliedAt).toBe('');
  });
});
