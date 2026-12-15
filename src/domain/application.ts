export const APPLICATION_STATUSES = [
  "待投递",
  "已投递",
  "笔试",
  "面试",
  "Offer",
  "已拒绝",
  "已撤回",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export interface Application {
  id: string;
  company: string;
  position: string;
  city: string;
  source: string;
  jobUrl: string;
  appliedAt: string;
  status: ApplicationStatus;
  nextActionAt: string;
  notes: string;
  updatedAt: string;
}

export type ApplicationInput = Omit<Application, "id" | "updatedAt">;
export type ApplicationPatch = Partial<ApplicationInput>;

export interface Preferences {
  sortBy: "nextActionAt" | "updatedAt";
  density: "comfortable" | "compact";
  highlightWithinDays: number;
}

export const DEFAULT_PREFERENCES: Preferences = {
  sortBy: "nextActionAt",
  density: "comfortable",
  highlightWithinDays: 3,
};

export interface ApplicationFilter {
  query?: string;
  status?: ApplicationStatus | "全部";
}

export const TERMINAL_STATUSES: ApplicationStatus[] = [
  "Offer",
  "已拒绝",
  "已撤回",
];

export const ALLOWED_NEXT_STATUSES: Record<
  ApplicationStatus,
  ApplicationStatus[]
> = {
  待投递: ["已投递", "已撤回"],
  已投递: ["笔试", "面试", "Offer", "已拒绝", "已撤回"],
  笔试: ["面试", "Offer", "已拒绝", "已撤回"],
  面试: ["Offer", "已拒绝", "已撤回"],
  Offer: [],
  已拒绝: [],
  已撤回: [],
};

export function isTerminalStatus(status: ApplicationStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}
