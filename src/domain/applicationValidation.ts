import {
  ALLOWED_NEXT_STATUSES,
  APPLICATION_STATUSES,
  Application,
  ApplicationInput,
  ApplicationStatus,
  isTerminalStatus,
} from "./application";

export interface ValidationIssue {
  code: "VALIDATION" | "DUPLICATE";
  message: string;
}

export type ValidationErrors = Partial<
  Record<keyof ApplicationInput, ValidationIssue>
>;

function issue(
  message: string,
  code: ValidationIssue["code"] = "VALIDATION",
): ValidationIssue {
  return { code, message };
}

export function localDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function normalized(value: string): string {
  return value.trim().toLocaleLowerCase();
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function validateApplication(
  input: ApplicationInput,
  existing: Application[],
  editingId?: string,
): ValidationErrors {
  const errors: ValidationErrors = {};
  const company = input.company.trim();
  const position = input.position.trim();

  if (!company) errors.company = issue("请填写公司名称");
  else if (company.length > 50)
    errors.company = issue("公司名称不能超过 50 个字");

  if (!position) errors.position = issue("请填写岗位名称");
  else if (position.length > 50)
    errors.position = issue("岗位名称不能超过 50 个字");

  if (input.city.length > 30) errors.city = issue("城市不能超过 30 个字");
  if (input.source.length > 20) errors.source = issue("来源不能超过 20 个字");
  if (input.notes.length > 500) errors.notes = issue("备注不能超过 500 个字");

  if (input.jobUrl.trim()) {
    try {
      const url = new URL(input.jobUrl.trim());
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        errors.jobUrl = issue("链接必须使用 http 或 https");
      }
    } catch {
      errors.jobUrl = issue("请输入有效的网址");
    }
  }

  if (!APPLICATION_STATUSES.includes(input.status)) {
    errors.status = issue("请选择有效的投递状态");
  }

  if (input.status !== "待投递") {
    if (!input.appliedAt)
      errors.appliedAt = issue("非待投递状态必须填写投递日期");
    else if (!isValidDate(input.appliedAt))
      errors.appliedAt = issue("投递日期格式应为 YYYY-MM-DD");
    else if (input.appliedAt > localDateString()) {
      errors.appliedAt = issue("投递日期不能晚于今天");
    }
  }

  if (input.nextActionAt && !isValidDate(input.nextActionAt)) {
    errors.nextActionAt = issue("下一步日期格式应为 YYYY-MM-DD");
  }
  if (
    input.nextActionAt &&
    input.appliedAt &&
    input.nextActionAt < input.appliedAt
  ) {
    errors.nextActionAt = issue("下一步日期不能早于投递日期");
  }
  if (isTerminalStatus(input.status) && input.nextActionAt) {
    errors.nextActionAt = issue("终态记录不能设置下一步日期");
  }

  const duplicate = existing.find((item) => {
    if (item.id === editingId || isTerminalStatus(item.status)) return false;
    return (
      normalized(item.company) === normalized(company) &&
      normalized(item.position) === normalized(position)
    );
  });
  if (duplicate) {
    errors.company = issue(
      "已有相同公司和岗位的进行中记录，请查看或编辑原记录",
      "DUPLICATE",
    );
  }

  return errors;
}

export function getTransitionError(
  current: ApplicationStatus,
  next: ApplicationStatus,
): string | undefined {
  if (current === next) return undefined;
  if (!ALLOWED_NEXT_STATUSES[current].includes(next)) {
    return current === "Offer" || current === "已拒绝" || current === "已撤回"
      ? "终态不可修改"
      : `${current}不能直接转为${next}`;
  }
  return undefined;
}

export function coerceTerminalActionDate(
  status: ApplicationStatus,
  nextActionAt: string,
): string {
  return isTerminalStatus(status) ? "" : nextActionAt;
}
