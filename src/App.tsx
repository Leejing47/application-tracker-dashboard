function App() {
  return (
    <main className="page-shell">
      <header className="page-header">
        <p className="eyebrow">APPLICATION TRACKER</p>
        <h1>求职 / 实习投递进度追踪看板</h1>
        <p className="intro">
          集中记录岗位、跟进投递进展，并安排下一步行动。
        </p>
      </header>
      <section className="setup-card" aria-labelledby="setup-title">
        <span className="setup-icon" aria-hidden="true">01</span>
        <div>
          <h2 id="setup-title">项目已初始化</h2>
          <p>需求与模块范围正在由小组确认，确认后开始搭建投递看板。</p>
        </div>
      </section>
    </main>
  );
}

export default App;
