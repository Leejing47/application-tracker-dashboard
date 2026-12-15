// 仅用于交互草稿恢复（表单未提交内容、状态选择），不属于业务数据存储。
export const DRAFT_KEYS = {
  newApplication: 'jobtrack.draft.application.new.v1',
  editApplication: (id: string) => `jobtrack.draft.application.${id}.v1`,
  transition: (id: string) => `jobtrack.draft.transition.${id}.v1`,
} as const;

export function readSessionDraft<T>(
  key: string,
  isValid: (value: unknown) => value is T,
): T | undefined {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return undefined;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

export function writeSessionDraft(key: string, value: unknown): void {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 草稿仅用于失败后恢复输入，存储不可用时忽略。
  }
}

export function clearSessionDraft(key: string): void {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // 忽略存储清理失败。
  }
}
