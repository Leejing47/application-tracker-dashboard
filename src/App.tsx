import { useCallback, useEffect, useState } from 'react';
import { mockApi, MockApiError } from './api/mockApi';
import { Button } from './components/ui';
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

  const refresh = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const [rows, prefs] = await Promise.all([
        mockApi.listApplications(),
        mockApi.getPreferences(),
      ]);
      setApplications(rows);
      setPreferences(prefs);
    } catch (cause) {
      setError(cause instanceof MockApiError ? cause.message : '读取投递数据失败');
    } finally {
      if (!silent) setLoading(false);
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

  const updateSort = async (sortBy: Preferences['sortBy']) => {
    try {
      const updated = await mockApi.updatePreferences({ sortBy });
      setPreferences(updated);
      setNotice('默认排序已保存');
      await refresh();
    } catch (cause) {
      setError(cause instanceof MockApiError ? cause.message : '保存偏好失败');
    }
  };

  const statusCount = (status: ApplicationStatus) =>
    applications.filter((item) => item.status === status).length;

  return (
    <main className="page-shell">
      <header className="page-header">
        <p className="eyebrow">APPLICATION TRACKER · 阶段二工程骨架</p>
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
              {applications.length === 0 ? (
                <p>还没有投递记录。空列表已保存，刷新页面也不会自动重新填入演示数据。</p>
              ) : (
                <ul className="board-list">
                  {applications.map((item) => (
                    <li key={item.id}>
                      <a className="board-list__link" href={`#/applications/${item.id}`}>
                        <span className="board-list__summary">
                          {`${item.company} · ${item.position} · ${item.status}`}
                        </span>
                        <span className="board-list__meta">
                          {`下一步：${item.nextActionAt || '未安排'}`}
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
            <label>
              默认排序{' '}
              <select
                value={preferences.sortBy}
                onChange={(event) => void updateSort(event.target.value as Preferences['sortBy'])}
              >
                <option value="nextActionAt">按下一步日期</option>
                <option value="updatedAt">按最近更新</option>
              </select>
            </label>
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
            <p>列表密度和待办高亮阈值将由交互模块继续接入。</p>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
