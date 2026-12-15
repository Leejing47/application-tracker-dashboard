import { useEffect, useState } from 'react';
import { mockApi } from '../../api/mockApi';
import {
  Button,
  EmptyState,
  InlineNotice,
  Modal,
  SelectField,
  StatusBadge,
} from '../../components/ui';
import {
  ALLOWED_NEXT_STATUSES,
  APPLICATION_STATUSES,
  Application,
  ApplicationStatus,
  isTerminalStatus,
} from '../../domain/application';
import type { ApplicationInput } from '../../domain/application';
import { ApplicationForm } from './ApplicationForm';
import { formatUpdatedAt } from './applicationFormModel';
import { getApiErrorMessage } from './errors';
import { clearSessionDraft, DRAFT_KEYS, readSessionDraft, writeSessionDraft } from './sessionDraft';
import './applications.css';

export interface ApplicationDetailProps {
  applicationId: string;
  applications: Application[];
  onRefresh: () => Promise<void>;
  onNotify: (message: string) => void;
  onNavigate: (hash: string) => void;
}

function isApplicationStatus(value: unknown): value is ApplicationStatus {
  return typeof value === 'string' && (APPLICATION_STATUSES as readonly string[]).includes(value);
}

function readTransitionDraft(id: string, currentStatus: ApplicationStatus): ApplicationStatus | '' {
  const draft = readSessionDraft(DRAFT_KEYS.transition(id), isApplicationStatus);
  if (!draft) return '';
  return ALLOWED_NEXT_STATUSES[currentStatus].includes(draft) ? draft : '';
}

export function ApplicationDetail({
  applicationId,
  applications,
  onRefresh,
  onNotify,
  onNavigate,
}: ApplicationDetailProps) {
  const application = applications.find((item) => item.id === applicationId);
  const [editing, setEditing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<ApplicationStatus | ''>(() =>
    application ? readTransitionDraft(applicationId, application.status) : '',
  );
  const [transitioning, setTransitioning] = useState(false);
  const [transitionError, setTransitionError] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    const key = DRAFT_KEYS.transition(applicationId);
    if (selectedStatus) writeSessionDraft(key, selectedStatus);
    else clearSessionDraft(key);
  }, [applicationId, selectedStatus]);

  if (!application) {
    return (
      <section className="setup-card" aria-label="岗位详情">
        <div className="application-panel">
          <EmptyState
            title="找不到这条投递记录"
            description="记录可能已被删除，或链接地址有误。"
            action={<Button onClick={() => onNavigate('#/board')}>返回看板</Button>}
          />
        </div>
      </section>
    );
  }

  const allowedStatuses = ALLOWED_NEXT_STATUSES[application.status];
  const terminal = isTerminalStatus(application.status);
  const activeStatus =
    selectedStatus && allowedStatuses.includes(selectedStatus) ? selectedStatus : '';

  const handleTransition = async () => {
    if (!activeStatus || !allowedStatuses.includes(activeStatus)) return;
    setTransitioning(true);
    setTransitionError('');
    try {
      await mockApi.transitionApplication(applicationId, activeStatus);
      setSelectedStatus('');
      clearSessionDraft(DRAFT_KEYS.transition(applicationId));
      await onRefresh();
      onNotify(`状态已更新为 ${activeStatus}`);
    } catch (cause) {
      setTransitionError(getApiErrorMessage(cause, '状态更新失败，请稍后重试'));
    } finally {
      setTransitioning(false);
    }
  };

  const handleUpdate = async (input: ApplicationInput) => {
    await mockApi.updateApplication(application.id, input);
    await onRefresh();
    setEditing(false);
    onNotify('投递记录已更新');
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setDeleteOpen(false);
    setDeleteError('');
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      await mockApi.deleteApplication(application.id);
      setDeleteOpen(false);
      onNotify('投递记录已删除');
      onNavigate('#/board');
      await onRefresh();
    } catch (cause) {
      setDeleteError(getApiErrorMessage(cause, '删除投递记录失败，请稍后重试'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="setup-card" aria-labelledby="application-detail-title">
      <div className="application-panel">
        {editing ? (
          <>
            <header className="application-detail__header">
              <div>
                <p className="eyebrow">岗位详情</p>
                <h2 id="application-detail-title">编辑投递记录</h2>
                <p className="application-detail__subtitle">
                  {application.company} · {application.position}
                </p>
              </div>
            </header>
            <ApplicationForm
              key={`edit-${application.id}`}
              mode="edit"
              initial={application}
              existing={applications}
              onSubmit={handleUpdate}
              onCancel={() => setEditing(false)}
            />
          </>
        ) : (
          <>
            <header className="application-detail__header">
              <div>
                <p className="eyebrow">岗位详情</p>
                <h2 id="application-detail-title" className="application-detail__title">
                  {application.company} · {application.position}
                </h2>
                <div className="application-detail__status">
                  <StatusBadge status={application.status} />
                </div>
              </div>
              <div className="application-detail__actions">
                <Button variant="secondary" onClick={() => setEditing(true)}>
                  编辑信息
                </Button>
                <Button variant="secondary" onClick={() => onNavigate('#/board')}>
                  返回看板
                </Button>
              </div>
            </header>

            <dl className="application-detail__grid">
              <div className="application-detail__item">
                <dt>公司名称</dt>
                <dd>{application.company}</dd>
              </div>
              <div className="application-detail__item">
                <dt>岗位名称</dt>
                <dd>{application.position}</dd>
              </div>
              <div className="application-detail__item">
                <dt>城市</dt>
                <dd>{application.city || '未填写'}</dd>
              </div>
              <div className="application-detail__item">
                <dt>来源</dt>
                <dd>{application.source || '未填写'}</dd>
              </div>
              <div className="application-detail__item">
                <dt>岗位链接</dt>
                <dd>
                  {application.jobUrl ? (
                    <a href={application.jobUrl} target="_blank" rel="noreferrer noopener">
                      {application.jobUrl}
                    </a>
                  ) : (
                    '未填写'
                  )}
                </dd>
              </div>
              <div className="application-detail__item">
                <dt>投递日期</dt>
                <dd>{application.appliedAt || '未填写'}</dd>
              </div>
              <div className="application-detail__item">
                <dt>下一步日期</dt>
                <dd>{application.nextActionAt || '未安排'}</dd>
              </div>
              <div className="application-detail__item">
                <dt>最近更新</dt>
                <dd>{formatUpdatedAt(application.updatedAt)}</dd>
              </div>
              <div className="application-detail__item application-detail__item--wide">
                <dt>备注</dt>
                <dd className="application-detail__notes">{application.notes || '未填写'}</dd>
              </div>
            </dl>

            <section className="application-detail__section" aria-labelledby="status-update-title">
              <h3 id="status-update-title">更新状态</h3>
              {terminal ? (
                <InlineNotice tone="info" title="终态记录已锁定">
                  <p>
                    {application.status} 属于终态，状态与下一步日期均不能再修改。
                    {application.status === '已撤回' ? ' 撤回会保留这条记录并继续参与统计。' : ''}
                  </p>
                </InlineNotice>
              ) : (
                <>
                  <SelectField
                    label="下一状态"
                    value={activeStatus}
                    placeholder="请选择下一状态"
                    options={allowedStatuses.map((status) => ({ value: status, label: status }))}
                    hint="状态只能前进，可跳级但不可回退；撤回会保留记录并参与统计，且不可恢复。"
                    disabled={transitioning}
                    onChange={(event) => {
                      setSelectedStatus(event.target.value as ApplicationStatus);
                      setTransitionError('');
                    }}
                  />
                  {activeStatus === '已撤回' && (
                    <InlineNotice tone="warning" title="撤回说明">
                      <p>撤回后记录仍保留在看板并参与统计，但状态会锁定为终态，无法继续推进。</p>
                    </InlineNotice>
                  )}
                  {transitionError && (
                    <InlineNotice tone="error" title="状态更新失败">
                      <p>{transitionError} 已保留你选择的状态。</p>
                      <div className="application-form__retry">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => void handleTransition()}
                          loading={transitioning}
                        >
                          重试更新状态
                        </Button>
                      </div>
                    </InlineNotice>
                  )}
                  <div className="application-detail__actions">
                    <Button
                      onClick={() => void handleTransition()}
                      loading={transitioning}
                      disabled={!activeStatus}
                    >
                      更新状态
                    </Button>
                  </div>
                </>
              )}
            </section>

            <section className="application-detail__section" aria-labelledby="delete-record-title">
              <h3 id="delete-record-title">删除记录</h3>
              <p>删除为不可恢复操作，删除后记录不再出现在看板与统计中。</p>
              <div className="application-detail__actions">
                <Button
                  variant="danger"
                  onClick={() => {
                    setDeleteError('');
                    setDeleteOpen(true);
                  }}
                >
                  删除记录
                </Button>
              </div>
            </section>
          </>
        )}

        <Modal
          open={deleteOpen}
          title="确认删除投递记录"
          description={`确定删除「${application.company} · ${application.position}」吗？删除后无法恢复，也不再参与统计。`}
          onClose={closeDeleteModal}
          footer={
            <>
              <Button variant="secondary" onClick={closeDeleteModal} disabled={deleting}>
                取消
              </Button>
              <Button variant="danger" onClick={() => void handleDelete()} loading={deleting}>
                {deleteError ? '重试删除' : '确认删除'}
              </Button>
            </>
          }
        >
          {deleteError && (
            <InlineNotice tone="error" title="删除失败">
              <p>{deleteError}</p>
            </InlineNotice>
          )}
        </Modal>
      </div>
    </section>
  );
}
