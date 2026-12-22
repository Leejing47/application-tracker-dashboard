import { useCallback, useEffect, useRef, useState } from 'react';
import { mockApi, MockApiError } from './api/mockApi';
import { Button, EmptyState, SelectField, StatusBadge, TextField } from './components/ui';
import {
  Application,
  ApplicationStatus,
  APPLICATION_STATUSES,
  DEFAULT_PREFERENCES,
  isTerminalStatus,
  Preferences,
} from './domain/application';
import { ApplicationDetail } from './features/applications/ApplicationDetail';
import { CreateApplicationPage } from './features/applications/CreateApplicationPage';
import './features/applications/applications.css';
import './features/board/board.css';

type Page = 'board' | 'settings' | 'detail' | 'create';

interface Route {
  page: Page;
  applicationId?: string;
}

const STATUS_CARD_CLASS: Record<ApplicationStatus, string> = {
  待投递: 'status-card--pending',
  已投递: 'status-card--applied',
  笔试: 'status-card--written',
  面试: 'status-card--interview',
  Offer: 'status-card--offer',
  已拒绝: 'status-card--rejected',
  已撤回: 'status-card--withdrawn',
};

function currentRoute(): Route {
  const segments = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (segments[0] === 'settings') return { page: 'settings' };
  if (segments[0] === 'applications') {
    if (segments[1] === 'new') return { page: 'create' };
    if (segments[1]) return { page: 'detail', applicationId: decodeURIComponent(segments[1]) };
  }
  return { page: 'board' };
}

function App() {
  const [route, setRoute] = useState<Route>(currentRoute);
  const [applications, setApplications] = useState<Application[]>([]);
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [mockFailures, setMockFailures] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | '全部'>('全部');
  const [highlightDraft, setHighlightDraft] = useState(
    String(DEFAULT_PREFERENCES.highlightWithinDays),
  );
  const isHighlightEditing = useRef(false);
  const refreshSequence = useRef(0);

  const refresh = useCallback(async (silent = false) => {
    const sequence = ++refreshSequence.current;
    if (!silent) setLoading(true);
    setError('');
    try {
      const [rows, prefs] = await Promise.all([
        mockApi.listApplications(),
        mockApi.getPreferences(),
      ]);
      if (sequence !== refreshSequence.current) return;
      setApplications(rows);
      setPreferences(prefs);
      if (!isHighlightEditing.current) {
        setHighlightDraft(String(prefs.highlightWithinDays));
      }
    } catch (cause) {
      if (sequence === refreshSequence.current) {
        setError(cause instanceof MockApiError ? cause.message : '读取投递数据失败');
      }
    } finally {
      if (sequence === refreshSequence.current && !silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const syncRoute = () => setRoute(currentRoute());
    window.addEventListener('hashchange', syncRoute);
    setMockFailures(mockApi.getMockFailuresEnabled());
    void refresh();
    return () => window.removeEventListener('hashchange', syncRoute);
  }, [refresh]);

  const navigate = useCallback((hash: string) => {
    window.location.hash = hash.startsWith('#') ? hash : `#${hash}`;
  }, []);

  const updateFailureSwitch = (enabled: boolean) => {
    mockApi.setMockFailures(enabled);
    setMockFailures(enabled);
    setNotice(enabled ? '模拟接口失败已开启' : '模拟接口失败已关闭');
  };

  const clearData = async () => {
    if (!window.confirm('确定清空全部投递记录吗？此操作无法撤销。')) return;
    try {
      await mockApi.clearApplications();
      setNotice('投递记录已清空');
      await refresh();
    } catch (cause) {
      setError(cause instanceof MockApiError ? cause.message : '清空数据失败');
    }
  };

  const restoreData = async () => {
    if (!window.confirm('确定恢复演示数据吗？当前记录将被替换，偏好也会恢复默认。')) return;
    try {
      await mockApi.restoreDemoData();
      setNotice('演示数据和默认偏好已恢复');
      await refresh();
    } catch (cause) {
      setError(cause instanceof MockApiError ? cause.message : '恢复演示数据失败');
    }
  };

  const updatePreferences = async (patch: Partial<Preferences>) => {
    try {
      const updated = await mockApi.updatePreferences(patch);
      setPreferences(updated);
      if ('highlightWithinDays' in patch) {
        setHighlightDraft(String(updated.highlightWithinDays));
      }
      setNotice('sortBy' in patch ? '默认排序已保存' : '偏好设置已保存');
      if ('sortBy' in patch) await refresh(true);
    } catch (cause) {
      setError(cause instanceof MockApiError ? cause.message : '保存偏好失败');
    }
  };

  const statusCount = (status: ApplicationStatus) =>
    applications.filter((item) => item.status === status).length;

  const selectStatusAndShowApplications = (status: ApplicationStatus) => {
    setStatusFilter((current) => (current === status ? '全部' : status));
    document.getElementById('applications-section')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const returnToBoardOverview = () => {
    setStatusFilter('全部');
    document.getElementById('board-overview')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const activeCount = applications.filter((item) => !isTerminalStatus(item.status)).length;

  const visibleApplications = applications.filter((item) => {
    const searchable =
      `${item.company} ${item.position} ${item.city} ${item.source}`.toLocaleLowerCase();
    const matchesQuery = !query.trim() || searchable.includes(query.trim().toLocaleLowerCase());
    const matchesStatus = statusFilter === '全部' || item.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const actionDateState = (date: string): 'overdue' | 'upcoming' | undefined => {
    if (!date) return undefined;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(`${date}T00:00:00`);
    const daysAway = Math.round((due.getTime() - today.getTime()) / 86_400_000);
    if (daysAway < 0) return 'overdue';
    if (daysAway <= preferences.highlightWithinDays) return 'upcoming';
    return undefined;
  };

  return (
    <main className="page-shell">
      <div className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="7" width="18" height="13" rx="3" />
              <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" />
              <path d="M3 12h18" />
            </svg>
          </span>
          <div>
            <div className="brand-name">APPLICATION TRACKER</div>
            <span className="brand-sub">投递进度管理</span>
          </div>
        </div>
        <nav aria-label="主导航" className="app-nav">
          <a
            href="#/board"
            aria-current={
              route.page === 'board' || route.page === 'create' || route.page === 'detail'
                ? 'page'
                : undefined
            }
          >
            投递看板
          </a>
          <a href="#/settings" aria-current={route.page === 'settings' ? 'page' : undefined}>
            偏好与数据
          </a>
        </nav>
      </div>

      <header id="board-overview" className="hero">
        <div className="hero__text">
          <p className="hero-chip">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2l2.4 6.4L21 11l-6.6 2.6L12 20l-2.4-6.4L3 11l6.6-2.6L12 2z" />
            </svg>
            2026 秋招 · 个人投递工作台
          </p>
          <h1>求职 / 实习投递进度追踪看板</h1>
          <p className="intro">
            集中记录岗位、跟进投递进展，并安排下一步行动。每一个 Offer，都从清晰的节奏开始。
          </p>
          <div className="hero__actions">
            {route.page === 'board' && (
              <a className="hero-cta" href="#/applications/new">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
                新增投递
              </a>
            )}
            <span className="hero__meta">
              共 {applications.length} 条记录 · {activeCount} 条待跟进
            </span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <svg width="186" height="186" viewBox="0 0 160 160">
            <circle
              cx="80"
              cy="80"
              r="62"
              fill="none"
              stroke="rgba(255,255,255,.2)"
              strokeWidth="16"
            />
            <circle
              cx="80"
              cy="80"
              r="62"
              fill="none"
              stroke="#fde68a"
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray="97 390"
              strokeDashoffset="0"
            />
            <circle
              cx="80"
              cy="80"
              r="62"
              fill="none"
              stroke="#67e8f9"
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray="97 390"
              strokeDashoffset="-97"
            />
            <circle
              cx="80"
              cy="80"
              r="62"
              fill="none"
              stroke="#f9a8d4"
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray="97 390"
              strokeDashoffset="-194"
            />
            <circle
              cx="80"
              cy="80"
              r="62"
              fill="none"
              stroke="#6ee7b7"
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray="97 390"
              strokeDashoffset="-291"
            />
          </svg>
          <div className="hero-art__center">
            <strong>{applications.length}</strong>
            <span>条投递记录</span>
          </div>
        </div>
      </header>

      {notice && (
        <p role="status" className="app-notice">
          {notice}
        </p>
      )}
      {error && (
        <section role="alert" className="setup-card error-card">
          <div>
            <h2>暂时无法完成操作</h2>
            <p>{error}</p>
            <button onClick={() => void refresh()}>重试读取</button>
          </div>
        </section>
      )}
      {loading && (
        <p role="status" className="app-loading">
          正在读取投递数据…
        </p>
      )}

      {!loading && route.page === 'board' && !error && (
        <>
          <section aria-label="投递状态统计" className="status-summary">
            {APPLICATION_STATUSES.map((status) => (
              <article
                key={status}
                className={`setup-card status-card ${STATUS_CARD_CLASS[status]}${statusFilter === status ? ' status-card--selected' : ''}`}
              >
                <button
                  type="button"
                  className="status-card__button"
                  aria-pressed={statusFilter === status}
                  aria-label={`${status}，${statusCount(status)} 条投递记录。点击筛选对应记录；再次点击显示全部。`}
                  onClick={() => selectStatusAndShowApplications(status)}
                >
                  <span className="status-card__label">
                    <i className="status-card__dot" aria-hidden="true" />
                    {status}
                  </span>
                  <strong>{statusCount(status)}</strong>
                </button>
              </article>
            ))}
          </section>
          <section
            id="applications-section"
            className="setup-card applications-section"
            aria-labelledby="board-title"
            tabIndex={-1}
          >
            <div className="application-panel">
              <div className="board-toolbar">
                <div>
                  <h2 id="board-title">我的投递</h2>
                  <p className="board-toolbar__sub">
                    共 {applications.length} 条记录 · {preferences.highlightWithinDays}{' '}
                    天内到期的待办会高亮提醒
                  </p>
                </div>
                <Button onClick={() => navigate('#/applications/new')}>
                  <span className="ui-button__icon" aria-hidden="true">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                  新增投递
                </Button>
              </div>
              <div className="board-filters">
                <TextField
                  label="搜索投递"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="公司、岗位、城市或来源"
                />
                <SelectField
                  label="筛选状态"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as ApplicationStatus | '全部')
                  }
                  options={[
                    { value: '全部', label: '全部状态' },
                    ...APPLICATION_STATUSES.map((status) => ({ value: status, label: status })),
                  ]}
                />
              </div>
              {statusFilter !== '全部' && (
                <div className="board-filter-summary" role="status">
                  <span>
                    正在查看“{statusFilter}” · {visibleApplications.length} 条记录
                  </span>
                  <button
                    type="button"
                    className="board-filter-summary__clear"
                    onClick={returnToBoardOverview}
                  >
                    返回看板顶部
                  </button>
                </div>
              )}
              {applications.length === 0 ? (
                <EmptyState
                  title="还没有投递记录"
                  description="空列表已保存，刷新页面也不会自动重新填入演示数据。"
                />
              ) : visibleApplications.length === 0 ? (
                <EmptyState title="没有匹配的投递记录" description="调整关键词或状态筛选后再试。" />
              ) : (
                <ul className={`board-list board-list--${preferences.density}`}>
                  {visibleApplications.map((item) => {
                    const dueState = actionDateState(item.nextActionAt);
                    return (
                      <li
                        key={item.id}
                        className={`board-list__item board-list__item--${dueState ?? 'normal'}${isTerminalStatus(item.status) ? ' board-list__item--terminal' : ''}`}
                      >
                        <a className="board-list__link" href={`#/applications/${item.id}`}>
                          <span className="board-list__summary">
                            {item.company} · {item.position} · <StatusBadge status={item.status} />
                          </span>
                          <span
                            className={`board-list__meta board-list__meta--${dueState ?? 'normal'}`}
                          >
                            {`下一步：${item.nextActionAt || '未安排'}${dueState === 'overdue' ? '（已逾期）' : dueState === 'upcoming' ? '（近期）' : ''}`}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </>
      )}

      {!loading && !error && route.page === 'create' && (
        <CreateApplicationPage
          applications={applications}
          onCancel={() => navigate('#/board')}
          onCreated={async (created) => {
            await refresh(true);
            setNotice('投递记录已创建');
            navigate(`#/applications/${created.id}`);
          }}
        />
      )}

      {!loading && !error && route.page === 'detail' && route.applicationId && (
        <ApplicationDetail
          key={route.applicationId}
          applicationId={route.applicationId}
          applications={applications}
          onRefresh={() => refresh(true)}
          onNotify={setNotice}
          onNavigate={navigate}
        />
      )}

      {!loading && route.page === 'settings' && (
        <section className="setup-card settings-card" aria-labelledby="settings-title">
          <div className="application-panel">
            <header className="settings-header">
              <p className="eyebrow">偏好设置</p>
              <h2 id="settings-title">偏好与演示数据</h2>
              <p className="application-detail__subtitle">
                调整看板的默认排序、列表密度与待办提醒范围，也可以管理演示数据或模拟接口失败。
              </p>
            </header>
            <div className="settings-grid">
              <SelectField
                label="默认排序"
                value={preferences.sortBy}
                onChange={(event) =>
                  void updatePreferences({ sortBy: event.target.value as Preferences['sortBy'] })
                }
                options={[
                  { value: 'nextActionAt', label: '按下一步日期' },
                  { value: 'updatedAt', label: '按最近更新' },
                ]}
              />
              <SelectField
                label="列表密度"
                value={preferences.density}
                onChange={(event) =>
                  void updatePreferences({ density: event.target.value as Preferences['density'] })
                }
                options={[
                  { value: 'comfortable', label: '舒适' },
                  { value: 'compact', label: '紧凑' },
                ]}
              />
              <TextField
                label="待办高亮阈值（天）"
                type="number"
                min={0}
                max={30}
                value={highlightDraft}
                onFocus={() => {
                  isHighlightEditing.current = true;
                }}
                onChange={(event) => {
                  setHighlightDraft(event.target.value);
                }}
                onBlur={(event) => {
                  isHighlightEditing.current = false;
                  const rawValue = event.currentTarget.value;
                  const value = Number(rawValue);
                  if (Number.isInteger(value) && value >= 0 && value <= 30) {
                    setHighlightDraft(rawValue);
                    void updatePreferences({ highlightWithinDays: value });
                  } else {
                    setHighlightDraft(String(preferences.highlightWithinDays));
                  }
                }}
                hint="下一步日期在此天数内时标为近期；过期项始终标记逾期。"
              />
            </div>
            <div className="settings-section">
              <h3>演示与故障模拟</h3>
              <label className="settings-switch">
                <input
                  type="checkbox"
                  aria-label="模拟接口失败（用于演示错误反馈与恢复）"
                  checked={mockFailures}
                  onChange={(event) => updateFailureSwitch(event.target.checked)}
                />
                <span>
                  <strong>模拟接口失败</strong>
                  <small>用于演示错误反馈与恢复</small>
                </span>
              </label>
              <div className="settings-actions">
                <button
                  className="settings-button settings-button--primary"
                  onClick={() => void restoreData()}
                >
                  恢复演示数据
                </button>
                <button
                  className="settings-button settings-button--danger"
                  onClick={() => void clearData()}
                >
                  清空全部数据
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
