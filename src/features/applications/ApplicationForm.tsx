import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Button, InlineNotice, SelectField, TextAreaField, TextField } from '../../components/ui';
import {
  APPLICATION_STATUSES,
  Application,
  ApplicationInput,
  ApplicationStatus,
  isTerminalStatus,
} from '../../domain/application';
import { validateApplication } from '../../domain/applicationValidation';
import type { ValidationErrors } from '../../domain/applicationValidation';
import {
  applyStatusChange,
  EMPTY_APPLICATION_FORM,
  formValuesFromApplication,
  isApplicationFormValues,
  normalizeFormValues,
} from './applicationFormModel';
import type { ApplicationFormValues } from './applicationFormModel';
import { getApiErrorMessage } from './errors';
import { clearSessionDraft, DRAFT_KEYS, readSessionDraft, writeSessionDraft } from './sessionDraft';
import './applications.css';

export interface ApplicationFormProps {
  mode: 'create' | 'edit';
  initial?: Application;
  existing: Application[];
  onSubmit: (input: ApplicationInput) => Promise<void>;
  onCancel: () => void;
}

const FIELD_IDS: Record<keyof ApplicationInput, string> = {
  company: 'application-company',
  position: 'application-position',
  city: 'application-city',
  source: 'application-source',
  jobUrl: 'application-job-url',
  appliedAt: 'application-applied-at',
  status: 'application-status',
  nextActionAt: 'application-next-action-at',
  notes: 'application-notes',
};

function draftKeyFor(mode: 'create' | 'edit', initial?: Application): string {
  if (mode === 'create') return DRAFT_KEYS.newApplication;
  return DRAFT_KEYS.editApplication(initial?.id ?? 'unknown');
}

function readInitialValues(mode: 'create' | 'edit', initial?: Application): ApplicationFormValues {
  const base = initial ? formValuesFromApplication(initial) : { ...EMPTY_APPLICATION_FORM };
  const draft = readSessionDraft(draftKeyFor(mode, initial), isApplicationFormValues);
  if (!draft) return base;
  const merged = { ...base, ...draft };
  if (initial) merged.status = initial.status;
  return merged;
}

export function ApplicationForm({
  mode,
  initial,
  existing,
  onSubmit,
  onCancel,
}: ApplicationFormProps) {
  const [form, setForm] = useState<ApplicationFormValues>(() => readInitialValues(mode, initial));
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const draftKey = draftKeyFor(mode, initial);
  const editingId = mode === 'edit' ? initial?.id : undefined;

  useEffect(() => {
    writeSessionDraft(draftKey, form);
  }, [draftKey, form]);

  const clearFieldError = (key: keyof ApplicationInput) => {
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const setField = <K extends keyof ApplicationFormValues>(
    key: K,
    value: ApplicationFormValues[K],
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    clearFieldError(key as keyof ApplicationInput);
    if (submitError) setSubmitError('');
  };

  const handleStatusChange = (status: ApplicationStatus) => {
    setForm((previous) => applyStatusChange(previous, status));
    clearFieldError('status');
    if (submitError) setSubmitError('');
  };

  const runSubmit = async () => {
    const input = normalizeFormValues(form);
    const validation = validateApplication(input, existing, editingId);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setSubmitError('');
      const firstField = (Object.keys(FIELD_IDS) as (keyof ApplicationInput)[]).find(
        (key) => validation[key],
      );
      if (firstField) document.getElementById(FIELD_IDS[firstField])?.focus();
      return;
    }

    setErrors({});
    setSubmitError('');
    setSubmitting(true);
    try {
      await onSubmit(input);
      clearSessionDraft(draftKey);
    } catch (cause) {
      setSubmitError(
        getApiErrorMessage(cause, mode === 'create' ? '保存投递记录失败' : '保存修改失败'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runSubmit();
  };

  const handleCancel = () => {
    clearSessionDraft(draftKey);
    onCancel();
  };

  const statusLocked = mode === 'edit';
  const isPending = form.status === '待投递';
  const terminal = isTerminalStatus(form.status);

  return (
    <form
      className="application-form"
      noValidate
      onSubmit={handleSubmit}
      aria-label={mode === 'create' ? '新增投递表单' : '编辑投递表单'}
    >
      {submitError && (
        <InlineNotice tone="error" title="保存失败">
          <p>{submitError} 已保留你填写的内容。</p>
          <div className="application-form__retry">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void runSubmit()}
              loading={submitting}
            >
              重试保存
            </Button>
          </div>
        </InlineNotice>
      )}

      <div className="application-form__grid">
        <TextField
          id={FIELD_IDS.company}
          label="公司名称"
          required
          value={form.company}
          error={errors.company?.message}
          placeholder="例如：星河科技"
          onChange={(event) => setField('company', event.target.value)}
        />
        <TextField
          id={FIELD_IDS.position}
          label="岗位名称"
          required
          value={form.position}
          error={errors.position?.message}
          placeholder="例如：前端开发实习生"
          onChange={(event) => setField('position', event.target.value)}
        />
        <TextField
          id={FIELD_IDS.city}
          label="城市"
          value={form.city}
          error={errors.city?.message}
          placeholder="例如：上海"
          onChange={(event) => setField('city', event.target.value)}
        />
        <TextField
          id={FIELD_IDS.source}
          label="来源"
          value={form.source}
          error={errors.source?.message}
          placeholder="例如：学校就业网、内推"
          onChange={(event) => setField('source', event.target.value)}
        />
        <TextField
          id={FIELD_IDS.jobUrl}
          label="岗位链接"
          type="url"
          value={form.jobUrl}
          error={errors.jobUrl?.message}
          hint="可留空；填写时需为 http:// 或 https:// 开头的合法链接"
          placeholder="https://example.com/jobs/123"
          onChange={(event) => setField('jobUrl', event.target.value)}
        />
        <SelectField
          id={FIELD_IDS.status}
          label="投递状态"
          value={form.status}
          disabled={statusLocked}
          options={
            statusLocked
              ? [{ value: form.status, label: form.status }]
              : APPLICATION_STATUSES.map((status) => ({ value: status, label: status }))
          }
          error={errors.status?.message}
          hint={
            statusLocked
              ? '状态请通过详情页的“更新状态”修改'
              : '默认待投递；选择其他状态时需填写投递日期'
          }
          onChange={(event) => handleStatusChange(event.target.value as ApplicationStatus)}
        />
        <TextField
          id={FIELD_IDS.appliedAt}
          label="投递日期"
          type="date"
          value={form.appliedAt}
          disabled={isPending}
          required={!isPending}
          error={errors.appliedAt?.message}
          hint={isPending ? '待投递状态无需填写，进入后续状态时会自动填入当天日期' : '不得晚于今天'}
          onChange={(event) => setField('appliedAt', event.target.value)}
        />
        <TextField
          id={FIELD_IDS.nextActionAt}
          label="下一步日期"
          type="date"
          value={form.nextActionAt}
          disabled={terminal}
          error={errors.nextActionAt?.message}
          hint={
            terminal ? '终态记录不能设置下一步日期' : '可留空；不得早于投递日期，逾期不影响保存'
          }
          onChange={(event) => setField('nextActionAt', event.target.value)}
        />
      </div>

      <TextAreaField
        id={FIELD_IDS.notes}
        label="备注"
        rows={4}
        value={form.notes}
        error={errors.notes?.message}
        hint={`最多 500 字，当前 ${form.notes.length} 字`}
        placeholder="记录岗位要求、面试准备、跟进事项等"
        onChange={(event) => setField('notes', event.target.value)}
      />

      <div className="application-form__actions">
        <Button type="submit" loading={submitting}>
          {mode === 'create' ? '保存投递记录' : '保存修改'}
        </Button>
        <Button variant="secondary" onClick={handleCancel} disabled={submitting}>
          取消
        </Button>
      </div>
    </form>
  );
}
