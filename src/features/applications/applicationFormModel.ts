import {
  APPLICATION_STATUSES,
  Application,
  ApplicationInput,
  ApplicationStatus,
  isTerminalStatus,
} from '../../domain/application';
import { localDateString } from '../../domain/applicationValidation';

export interface ApplicationFormValues {
  company: string;
  position: string;
  city: string;
  source: string;
  jobUrl: string;
  appliedAt: string;
  status: ApplicationStatus;
  nextActionAt: string;
  notes: string;
}

export const EMPTY_APPLICATION_FORM: ApplicationFormValues = {
  company: '',
  position: '',
  city: '',
  source: '',
  jobUrl: '',
  appliedAt: '',
  status: '待投递',
  nextActionAt: '',
  notes: '',
};

export function formValuesFromApplication(application: Application): ApplicationFormValues {
  return {
    company: application.company,
    position: application.position,
    city: application.city,
    source: application.source,
    jobUrl: application.jobUrl,
    appliedAt: application.appliedAt,
    status: application.status,
    nextActionAt: application.nextActionAt,
    notes: application.notes,
  };
}

export function normalizeFormValues(values: ApplicationFormValues): ApplicationInput {
  return {
    company: values.company.trim(),
    position: values.position.trim(),
    city: values.city.trim(),
    source: values.source.trim(),
    jobUrl: values.jobUrl.trim(),
    notes: values.notes.trim(),
    status: values.status,
    appliedAt: values.status === '待投递' ? '' : values.appliedAt,
    nextActionAt: isTerminalStatus(values.status) ? '' : values.nextActionAt,
  };
}

export function applyStatusChange(
  values: ApplicationFormValues,
  nextStatus: ApplicationStatus,
): ApplicationFormValues {
  const next = { ...values, status: nextStatus };
  if (nextStatus === '待投递') {
    next.appliedAt = '';
  } else if (!next.appliedAt) {
    next.appliedAt = localDateString();
  }
  if (isTerminalStatus(nextStatus)) {
    next.nextActionAt = '';
  }
  return next;
}

const FORM_KEYS: (keyof ApplicationFormValues)[] = [
  'company',
  'position',
  'city',
  'source',
  'jobUrl',
  'appliedAt',
  'status',
  'nextActionAt',
  'notes',
];

export function isApplicationFormValues(value: unknown): value is ApplicationFormValues {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  if (
    typeof record.status !== 'string' ||
    !(APPLICATION_STATUSES as readonly string[]).includes(record.status)
  ) {
    return false;
  }
  return FORM_KEYS.every((key) => typeof record[key] === 'string');
}

export function formatUpdatedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}
