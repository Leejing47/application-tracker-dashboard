import {
  ALLOWED_NEXT_STATUSES,
  Application,
  ApplicationFilter,
  ApplicationInput,
  ApplicationPatch,
  ApplicationStatus,
  DEFAULT_PREFERENCES,
  Preferences,
  isTerminalStatus,
} from "../domain/application";
import {
  coerceTerminalActionDate,
  getTransitionError,
  localDateString,
  validateApplication,
} from "../domain/applicationValidation";

const APPLICATIONS_KEY = "jobtrack.applications.v1";
const PREFERENCES_KEY = "jobtrack.prefs.v1";
const FAILURES_KEY = "jobtrack.mock.failures.v1";
const MIN_DELAY_MS = 250;
const MAX_DELAY_MS = 450;

export type MockApiErrorCode =
  | "VALIDATION"
  | "DUPLICATE"
  | "NOT_FOUND"
  | "INVALID_TRANSITION"
  | "MOCK_FAILURE"
  | "STORAGE";

export class MockApiError extends Error {
  constructor(
    public code: MockApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "MockApiError";
  }
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : (JSON.parse(value) as T);
  } catch {
    throw new MockApiError("STORAGE", "本地数据读取失败，请恢复演示数据后重试");
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new MockApiError("STORAGE", "本地数据保存失败，请检查浏览器存储空间");
  }
}

function todayOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return localDateString(date);
}

function seedApplications(): Application[] {
  const now = new Date().toISOString();
  return [
    {
      id: "demo-1",
      company: "星河科技",
      position: "前端开发实习生",
      city: "上海",
      source: "学校就业网",
      jobUrl: "",
      appliedAt: "",
      status: "待投递",
      nextActionAt: todayOffset(2),
      notes: "完善项目经历后投递",
      updatedAt: now,
    },
    {
      id: "demo-2",
      company: "远山网络",
      position: "Web 开发实习生",
      city: "杭州",
      source: "招聘网站",
      jobUrl: "",
      appliedAt: todayOffset(-8),
      status: "已投递",
      nextActionAt: todayOffset(1),
      notes: "留意邮件回复",
      updatedAt: now,
    },
    {
      id: "demo-3",
      company: "青禾数据",
      position: "软件工程实习生",
      city: "北京",
      source: "内推",
      jobUrl: "",
      appliedAt: todayOffset(-6),
      status: "笔试",
      nextActionAt: todayOffset(2),
      notes: "周五前完成笔试",
      updatedAt: now,
    },
    {
      id: "demo-4",
      company: "白露智能",
      position: "React 开发实习生",
      city: "深圳",
      source: "招聘网站",
      jobUrl: "",
      appliedAt: todayOffset(-4),
      status: "面试",
      nextActionAt: todayOffset(3),
      notes: "准备项目介绍",
      updatedAt: now,
    },
    {
      id: "demo-5",
      company: "木棉软件",
      position: "前端工程师",
      city: "广州",
      source: "公司官网",
      jobUrl: "",
      appliedAt: todayOffset(-12),
      status: "Offer",
      nextActionAt: "",
      notes: "等待确认入职时间",
      updatedAt: now,
    },
    {
      id: "demo-6",
      company: "北辰互联",
      position: "前端实习生",
      city: "南京",
      source: "招聘网站",
      jobUrl: "",
      appliedAt: todayOffset(-10),
      status: "已拒绝",
      nextActionAt: "",
      notes: "",
      updatedAt: now,
    },
    {
      id: "demo-7",
      company: "云杉工作室",
      position: "Web 实习生",
      city: "成都",
      source: "宣讲会",
      jobUrl: "",
      appliedAt: todayOffset(-9),
      status: "已撤回",
      nextActionAt: "",
      notes: "时间安排冲突",
      updatedAt: now,
    },
  ];
}

function ensureInitialized(): void {
  try {
    if (localStorage.getItem(APPLICATIONS_KEY) === null) {
      writeStorage(APPLICATIONS_KEY, seedApplications());
    }
    if (localStorage.getItem(PREFERENCES_KEY) === null) {
      writeStorage(PREFERENCES_KEY, DEFAULT_PREFERENCES);
    }
    if (localStorage.getItem(FAILURES_KEY) === null) {
      writeStorage(FAILURES_KEY, false);
    }
  } catch (error) {
    if (error instanceof MockApiError) throw error;
    throw new MockApiError("STORAGE", "无法初始化本地演示数据");
  }
}

function readApplications(): Application[] {
  ensureInitialized();
  const value = readStorage<unknown>(APPLICATIONS_KEY, []);
  if (!Array.isArray(value))
    throw new MockApiError("STORAGE", "投递数据格式无效");
  return value as Application[];
}

function writeApplications(applications: Application[]): void {
  writeStorage(APPLICATIONS_KEY, applications);
}

async function request<T>(operation: () => T): Promise<T> {
  const delay =
    MIN_DELAY_MS +
    Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1));
  await new Promise((resolve) => window.setTimeout(resolve, delay));
  ensureInitialized();
  if (readStorage<boolean>(FAILURES_KEY, false)) {
    throw new MockApiError("MOCK_FAILURE", "模拟接口失败，请检查网络后重试");
  }
  try {
    return operation();
  } catch (error) {
    if (error instanceof MockApiError) throw error;
    throw new MockApiError("STORAGE", "数据操作失败，请稍后重试");
  }
}

function validationError(
  input: ApplicationInput,
  existing: Application[],
  editingId?: string,
): void {
  const errors = validateApplication(input, existing, editingId);
  const firstIssue = Object.values(errors)[0];
  if (!firstIssue) return;
  throw new MockApiError(firstIssue.code, firstIssue.message);
}

function normalizeInput(input: ApplicationInput): ApplicationInput {
  return {
    ...input,
    company: input.company.trim(),
    position: input.position.trim(),
    city: input.city.trim(),
    source: input.source.trim(),
    jobUrl: input.jobUrl.trim(),
    appliedAt: input.status === "待投递" ? "" : input.appliedAt,
    notes: input.notes.trim(),
    nextActionAt: coerceTerminalActionDate(input.status, input.nextActionAt),
  };
}

function createId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `app-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export const mockApi = {
  async listApplications(
    filter: ApplicationFilter = {},
  ): Promise<Application[]> {
    return request(() => {
      const query = filter.query?.trim().toLocaleLowerCase() ?? "";
      const preferences = readStorage<Preferences>(
        PREFERENCES_KEY,
        DEFAULT_PREFERENCES,
      );
      return readApplications()
        .filter((item) => {
          const matchesStatus =
            !filter.status ||
            filter.status === "全部" ||
            item.status === filter.status;
          const searchable =
            `${item.company} ${item.position} ${item.city} ${item.source}`.toLocaleLowerCase();
          return matchesStatus && (!query || searchable.includes(query));
        })
        .sort((left, right) => {
          const leftValue =
            preferences.sortBy === "updatedAt"
              ? left.updatedAt
              : left.nextActionAt || "9999-12-31";
          const rightValue =
            preferences.sortBy === "updatedAt"
              ? right.updatedAt
              : right.nextActionAt || "9999-12-31";
          return leftValue.localeCompare(rightValue);
        });
    });
  },

  async getApplication(id: string): Promise<Application> {
    return request(() => {
      const item = readApplications().find(
        (application) => application.id === id,
      );
      if (!item) throw new MockApiError("NOT_FOUND", "找不到这条投递记录");
      return item;
    });
  },

  async createApplication(input: ApplicationInput): Promise<Application> {
    return request(() => {
      const existing = readApplications();
      const normalizedInput = normalizeInput(input);
      validationError(normalizedInput, existing);
      const created: Application = {
        ...normalizedInput,
        id: createId(),
        updatedAt: new Date().toISOString(),
      };
      writeApplications([created, ...existing]);
      return created;
    });
  },

  async updateApplication(
    id: string,
    patch: ApplicationPatch,
  ): Promise<Application> {
    return request(() => {
      const existing = readApplications();
      const index = existing.findIndex((item) => item.id === id);
      if (index < 0) throw new MockApiError("NOT_FOUND", "找不到这条投递记录");
      const current = existing[index];
      if (patch.status && patch.status !== current.status) {
        const transitionError = getTransitionError(
          current.status,
          patch.status,
        );
        if (transitionError)
          throw new MockApiError("INVALID_TRANSITION", transitionError);
      }
      const next = { ...current, ...patch };
      const normalizedInput = normalizeInput(next);
      validationError(normalizedInput, existing, id);
      const updated = {
        ...normalizedInput,
        id,
        updatedAt: new Date().toISOString(),
      };
      const result = [...existing];
      result[index] = updated;
      writeApplications(result);
      return updated;
    });
  },

  async transitionApplication(
    id: string,
    nextStatus: ApplicationStatus,
  ): Promise<Application> {
    return request(() => {
      const existing = readApplications();
      const index = existing.findIndex((item) => item.id === id);
      if (index < 0) throw new MockApiError("NOT_FOUND", "找不到这条投递记录");
      const current = existing[index];
      const reason = getTransitionError(current.status, nextStatus);
      if (reason) throw new MockApiError("INVALID_TRANSITION", reason);
      if (
        nextStatus !== current.status &&
        !ALLOWED_NEXT_STATUSES[current.status].includes(nextStatus)
      ) {
        throw new MockApiError(
          "INVALID_TRANSITION",
          `${current.status}不能转为${nextStatus}`,
        );
      }
      const updated: Application = {
        ...current,
        status: nextStatus,
        appliedAt: current.appliedAt || localDateString(),
        nextActionAt: coerceTerminalActionDate(
          nextStatus,
          current.nextActionAt,
        ),
        updatedAt: new Date().toISOString(),
      };
      const result = [...existing];
      result[index] = updated;
      writeApplications(result);
      return updated;
    });
  },

  async deleteApplication(id: string): Promise<{ success: true }> {
    return request(() => {
      const existing = readApplications();
      if (!existing.some((item) => item.id === id)) {
        throw new MockApiError("NOT_FOUND", "找不到这条投递记录");
      }
      writeApplications(existing.filter((item) => item.id !== id));
      return { success: true };
    });
  },

  async getPreferences(): Promise<Preferences> {
    return request(() => readStorage(PREFERENCES_KEY, DEFAULT_PREFERENCES));
  },

  async updatePreferences(patch: Partial<Preferences>): Promise<Preferences> {
    return request(() => {
      const updated = {
        ...readStorage(PREFERENCES_KEY, DEFAULT_PREFERENCES),
        ...patch,
      };
      if (!["nextActionAt", "updatedAt"].includes(updated.sortBy)) {
        throw new MockApiError("VALIDATION", "默认排序选项无效");
      }
      if (!["comfortable", "compact"].includes(updated.density)) {
        throw new MockApiError("VALIDATION", "列表密度选项无效");
      }
      if (
        !Number.isInteger(updated.highlightWithinDays) ||
        updated.highlightWithinDays < 0 ||
        updated.highlightWithinDays > 30
      ) {
        throw new MockApiError("VALIDATION", "待办高亮天数须为 0 到 30 的整数");
      }
      writeStorage(PREFERENCES_KEY, updated);
      return updated;
    });
  },

  async clearApplications(): Promise<{ success: true }> {
    return request(() => {
      writeApplications([]);
      return { success: true };
    });
  },

  async restoreDemoData(): Promise<Application[]> {
    return request(() => {
      const demo = seedApplications();
      writeApplications(demo);
      writeStorage(PREFERENCES_KEY, DEFAULT_PREFERENCES);
      return demo;
    });
  },

  getMockFailuresEnabled(): boolean {
    ensureInitialized();
    return readStorage<boolean>(FAILURES_KEY, false);
  },

  setMockFailures(enabled: boolean): void {
    ensureInitialized();
    writeStorage(FAILURES_KEY, enabled);
  },
};

export function allowedNextStatuses(
  status: ApplicationStatus,
): ApplicationStatus[] {
  return [...ALLOWED_NEXT_STATUSES[status]];
}

export function isTerminal(application: Application): boolean {
  return isTerminalStatus(application.status);
}
