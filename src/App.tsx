import { useCallback, useEffect, useRef, useState } from 'react';
import { mockApi, MockApiError } from './api/mockApi';
import { Button, EmptyState, SelectField, StatusBadge, TextField } from './components/ui';
import {
  Application,
  ApplicationStatus,
  APPLICATION_STATUSES,
  DEFAULT_PREFERENCES,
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
      <header className="page-header">
        <p className="eyebrow">APPLICATION TRACKER · 投递进度管理</p>
        <h1>求职 / 实习投递进度追踪看板</h1>
        <p className="intro">集中记录岗位、跟进投递进展，并安排下一步行动。</p>
      </header>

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

      {notice && <p role="status">{notice}</p>}
      {error && (
        <section role="alert" className="setup-card">
          <div>
            <h2>暂时无法完成操作</h2>
            <p>{error}</p>
            <button onClick={() => void refresh()}>重试读取</button>
          </div>
        </section>
      )}
      {loading && <p role="status">正在读取投递数据…</p>}

      {!loading && route.page === 'board' && !error && (
        <>
          <section aria-label="投递状态统计" className="status-summary">
            {APPLICATION_STATUSES.map((status) => (
              <article key={status} className="setup-card">
                <div>
                  <p>{status}</p>
                  <strong>{statusCount(status)}</strong>
                </div>
              </article>
            ))}
          </section>
          <section className="setup-card" aria-labelledby="board-title">
            <div className="application-panel">
              <div className="board-toolbar">
                <h2 id="board-title">我的投递</h2>
                <Button onClick={() => navigate('#/applications/new')}>新增投递</Button>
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
              {applications.length === 0 ? (
                <EmptyState
                  title="还没有投递记录"
                  description="空列表已保存，刷新页面也不会自动重新填入演示数据。"
                />
              ) : visibleApplications.length === 0 ? (
                <EmptyState title="没有匹配的投递记录" description="调整关键词或状态筛选后再试。" />
              ) : (
                <ul className={`board-list board-list--${preferences.density}`}>
                  {visibleApplications.map((item) => (
                    <li
                      key={item.id}
                      className={`board-list__item board-list__item--${actionDateState(item.nextActionAt) ?? 'normal'}`}
                    >
                      <a className="board-list__link" href={`#/applications/${item.id}`}>
                        <span className="board-list__summary">
                          {item.company} · {item.position} · <StatusBadge status={item.status} />
                        </span>
                        <span className="board-list__meta">
                          {`下一步：${item.nextActionAt || '未安排'}${actionDateState(item.nextActionAt) === 'overdue' ? '（已逾期）' : actionDateState(item.nextActionAt) === 'upcoming' ? '（近期）' : ''}`}
                        </span>
                      </a>
                    </li>
                  ))}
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
        <section className="setup-card" aria-labelledby="settings-title">
          <div>
            <h2 id="settings-title">偏好与演示数据</h2>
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
            <p>
              <label>
                <input
                  type="checkbox"
                  checked={mockFailures}
                  onChange={(event) => updateFailureSwitch(event.target.checked)}
                />
                模拟接口失败（用于演示错误反馈与恢复）
              </label>
            </p>
            <p>
              <button onClick={() => void restoreData()}>恢复演示数据</button>{' '}
              <button onClick={() => void clearData()}>清空全部数据</button>
            </p>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
