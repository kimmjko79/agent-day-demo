'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Action, Batch, Definitions, Metric } from '@/lib/quality';

type Dashboard = { definitions: Definitions; metrics: Metric[]; batches: Batch[]; actions: Action[] };
type Message = { role: 'user' | 'assistant'; text: string; headers?: string[]; rows?: string[][] };
type Draft = { id?: number; batch_id: number; description: string; owner: string; status: Action['status'] };
const statusNames = { open: '미착수', in_progress: '진행 중', done: '완료' };
const number = (value: number, digits = 0) => value.toLocaleString('ko-KR', { maximumFractionDigits: digits });
const batchName = (id: number) => `BATCH-${String(id).padStart(4, '0')}`;

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/></>,
    clipboard: <><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5h6M9 11h6M9 15h6"/></>,
    pulse: <><path d="M3 12h4l2.2-6 4.1 12 2.2-6H21"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></>,
    arrow: <path d="m9 18 6-6-6-6"/>,
    chevron: <path d="m7 10 5 5 5-5"/>,
    plus: <path d="M12 5v14M5 12h14"/>,
    chat: <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3A7.5 7.5 0 1 1 20 11.5Z"/><path d="M9 11h.01M12.5 11h.01M16 11h.01"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    check: <path d="m5 12 4 4L19 6"/>,
    alert: <><path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v4M12 17h.01"/></>,
    box: <><path d="m3 7 9-4 9 4v10l-9 4-9-4V7ZM3 7l9 4 9-4M12 11v10"/></>,
    send: <><path d="m3 3 18 9-18 9 4-9-4-9ZM7 12h14"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function HomePage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'risk' | 'normal'>('all');
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ role: 'assistant', text: '안녕하세요! 생산 품질 데이터를 함께 살펴볼게요. 궁금한 내용을 물어보세요.' }]);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/dashboard', { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setData(result); setError('');
    } catch (e) { setError(e instanceof Error ? e.message : '데이터를 불러오지 못했습니다.'); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const filtered = useMemo(() => (data?.batches ?? []).filter((batch) => {
    const query = search.trim().toLowerCase();
    return (!query || batchName(batch.id).toLowerCase().includes(query) || String(batch.id).includes(query))
      && (filter === 'all' || (filter === 'risk' ? batch.is_risk : !batch.is_risk));
  }), [data, search, filter]);
  const pages = Math.max(1, Math.ceil(filtered.length / 8));
  const currentPage = Math.min(page, pages);
  const rows = filtered.slice((currentPage - 1) * 8, currentPage * 8);
  const riskCount = data?.batches.filter((batch) => batch.is_risk).length ?? 0;
  const openCount = data?.actions.filter((action) => action.status !== 'done').length ?? 0;
  const risk = data?.definitions.batchRisk;

  async function saveAction(event: React.FormEvent) {
    event.preventDefault();
    if (!draft) return;
    setSaving(true);
    try {
      const response = await fetch('/api/actions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setDraft(null);
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : '저장하지 못했습니다.'); }
    finally { setSaving(false); }
  }

  async function ask(value: string) {
    const text = value.trim();
    if (!text || asking) return;
    setQuestion(''); setMessages((previous) => [...previous, { role: 'user', text }]); setAsking(true);
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: text }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setMessages((previous) => [...previous, { role: 'assistant', ...result }]);
    } catch (e) { setMessages((previous) => [...previous, { role: 'assistant', text: e instanceof Error ? e.message : '질문을 처리하지 못했습니다.' }]); }
    finally { setAsking(false); }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#overview"><span className="brand-mark"><Icon name="pulse" size={23}/></span><span>QUALIX<small>QUALITY MANAGEMENT</small></span></a>
      <div className="nav-label">WORKSPACE</div>
      <nav><a className="nav-item active" href="#overview"><Icon name="grid" size={18}/> 품질 대시보드</a><a className="nav-item" href="#batches"><Icon name="layers" size={18}/> 배치 현황</a><a className="nav-item" href="#actions"><Icon name="clipboard" size={18}/> 시정조치 관리</a></nav>
      <div className="sidebar-bottom"><div className="sidebar-help"><span className="help-icon">✳</span><strong>더 나은 품질을 위한 시작</strong><p>데이터를 확인하고 빠르게<br/>개선 조치를 기록해 보세요.</p></div><div className="profile"><span className="avatar">Q</span><span><strong>품질 관리자</strong><small>Quality team</small></span><Icon name="chevron" size={16}/></div></div>
    </aside>
    <main className="main" id="overview">
      <header className="topbar"><div><span className="breadcrumb">WORKSPACE</span><span className="slash">/</span><strong>품질 대시보드</strong></div><span className="topbar-status"><span className="status-dot"/> 품질 관리 시스템 <span className="demo-tag">DEMO</span></span></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow"><span/> QUALITY OVERVIEW</div><h1>생산 품질 대시보드</h1><p>생산 현황을 한눈에 확인하고, 품질 개선을 관리하세요.</p></div><div className="data-label"><Icon name="pulse" size={16}/> 전체 데이터 기준</div></div>
        {error && <div className="error-banner" role="alert">{error} <button onClick={() => void load()}>다시 불러오기</button></div>}
        {!data ? <div className="loading">{error ? '데이터를 표시할 수 없습니다.' : '품질 데이터를 불러오는 중입니다...'}</div> : <>
          <div className="section-title"><div><h2>품질 현황 요약</h2><p>전체 생산 배치의 주요 품질 지표입니다.</p></div><span className="mock-label"><span/> 모의 품질 기준 적용</span></div>
          <div className="kpi-grid">{data.metrics.map((metric, index) => <div className="kpi-card" key={metric.id}>
            <div className="kpi-top"><span>{metric.name}</span><span className={`kpi-icon kpi-icon-${index % 5}`}><Icon name={['layers', 'pulse', 'check', 'alert', 'box'][index % 5]} size={18}/></span></div>
            <div className="kpi-value">{number(metric.value, metric.aggregation === 'avg' ? 2 : 0)} <span>{metric.unit}</span></div>
            <div className="kpi-foot">{metric.risk ? <><span className={metric.isRisk ? 'mini-dot danger' : 'mini-dot'}/>{metric.isRisk ? '기준 확인 필요' : '기준 내'} <span className="muted"> · 위험 {metric.risk.value}{metric.unit} {metric.risk.operator === 'gte' ? '이상' : '이하'}</span></> : <><span className="mini-dot"/> 전체 배치 기준</>}</div>
            <div className="metric-method">{metric.aggregation === 'avg' ? '평균' : metric.aggregation === 'sum' ? '합계' : '개수'}{metric.filter ? ' · 조건 적용' : ''}</div>
          </div>)}</div>
          <div className="workspace-grid">
            <section className="panel batch-panel" id="batches">
              <div className="panel-heading"><div><div className="panel-kicker">BATCH MONITORING</div><h2>배치별 품질 현황 <span className="count-badge">{number(filtered.length)}</span></h2><p>배치별 품질을 확인하고 시정조치를 등록하세요.</p></div><span className="panel-icon"><Icon name="layers" size={20}/></span></div>
              <div className="table-controls"><div className="search-box"><Icon name="search" size={17}/><input aria-label="배치 검색" placeholder="배치 번호 검색" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }}/></div><div className="filter-group" aria-label="배치 위험 필터">{([['all', '전체'], ['risk', '위험'], ['normal', '정상']] as const).map(([value, label]) => <button key={value} className={filter === value ? 'selected' : ''} onClick={() => { setFilter(value); setPage(1); }}>{label}</button>)}</div></div>
              <div className="table-wrap"><table><thead><tr><th>배치 번호</th><th>생산 수량</th><th>불량률 <small>(개/1,000개)</small></th><th>품질 점수</th><th>상태</th><th>시정조치</th></tr></thead><tbody>
                {rows.map((batch) => <tr key={batch.id}><td><strong className="batch-id">{batchName(batch.id)}</strong></td><td>{number(batch.production_volume)} <span className="unit">개</span></td><td>{number(batch.defect_rate, 2)}</td><td>{number(batch.quality_score, 1)} <span className="unit">점</span></td><td><span className={`pill ${batch.is_risk ? 'pill-risk' : 'pill-normal'}`}><span/> {batch.is_risk ? '위험' : '정상'}</span></td><td><button className="action-link" onClick={() => setDraft({ batch_id: batch.id, description: '', owner: '', status: 'open' })}>{batch.action_count ? `${batch.action_count}건 · 추가` : '등록'} <Icon name="arrow" size={14}/></button></td></tr>)}
                {!rows.length && <tr><td colSpan={6} className="empty">조건에 맞는 배치가 없습니다.</td></tr>}
              </tbody></table></div>
              <div className="table-footer"><span>총 {number(filtered.length)}건 중 {filtered.length ? (currentPage - 1) * 8 + 1 : 0}–{Math.min(currentPage * 8, filtered.length)}건</span><div className="pagination"><button aria-label="이전 페이지" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>‹</button><span>{currentPage} <em>/ {pages}</em></span><button aria-label="다음 페이지" disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>›</button></div></div>
            </section>
            <div className="right-column">
              <section className="panel risk-panel"><div className="panel-kicker">QUALITY SIGNAL</div><h2>품질 위험 현황</h2><p className="panel-subtitle">모의 기준에 따른 배치 분포</p><div className="risk-total"><div><span>위험 배치</span><strong>{number(riskCount)}<small>건</small></strong></div><span className="risk-symbol"><Icon name="alert" size={23}/></span></div><div className="progress"><span style={{ width: `${data.batches.length ? riskCount / data.batches.length * 100 : 0}%` }}/></div><div className="risk-legend"><span><i className="legend-risk"/> 위험 {number(riskCount)}건</span><span><i className="legend-normal"/> 정상 {number(data.batches.length - riskCount)}건</span></div><div className="rule-box"><strong>ⓘ &nbsp;위험 판정 기준</strong><p>불량률 {risk?.value} {risk?.unit} {risk?.operator === 'gte' ? '이상' : '이하'}</p><small>실제 사내 기준이 아닌 데모용 모의 기준입니다.</small></div><button className="text-button" onClick={() => { setFilter('risk'); setPage(1); document.getElementById('batches')?.scrollIntoView({ behavior: 'smooth' }); }}>위험 배치 살펴보기 <Icon name="arrow" size={15}/></button></section>
              <section className="panel actions-panel" id="actions"><div className="panel-kicker">CORRECTIVE ACTIONS</div><div className="actions-heading"><div><h2>최근 시정조치</h2><p className="panel-subtitle">진행 중인 조치를 확인하세요.</p></div><span className="open-count">{openCount}건 진행</span></div>
                {data.actions.length ? <div className="action-list">{data.actions.map((action) => <button className="action-item" key={action.id} onClick={() => setDraft({ id: action.id, batch_id: action.batch_id, description: action.description, owner: action.owner, status: action.status })}><span className="action-item-icon"><Icon name="clipboard" size={17}/></span><span className="action-copy"><strong>{action.description}</strong><small>{batchName(action.batch_id)} · {action.owner}</small></span><span className={`action-status ${action.status}`}>{statusNames[action.status]}</span></button>)}</div> : <div className="empty-actions"><span><Icon name="clipboard" size={22}/></span><strong>아직 등록된 조치가 없어요</strong><p>배치 목록에서 시정조치를 등록해 보세요.</p></div>}
              </section>
            </div>
          </div>
          <footer>QUALIX <span>·</span> 생산 품질 관리 대시보드 <span>·</span> 배치 번호는 원본 데이터의 행 번호로 생성되었습니다.</footer>
        </>}
      </div>
    </main>
    {draft && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDraft(null); }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-header"><div><div className="panel-kicker">CORRECTIVE ACTION</div><h2 id="modal-title">시정조치 {draft.id ? '수정' : '등록'}</h2><p>{batchName(draft.batch_id)} 배치의 개선 조치를 기록합니다.</p></div><button className="icon-button" aria-label="닫기" onClick={() => setDraft(null)}><Icon name="close"/></button></div><form onSubmit={saveAction}><label>조치 내용 <b>*</b><textarea required maxLength={2000} placeholder="문제에 대한 시정조치 내용을 입력하세요." value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })}/></label><label>담당자 <b>*</b><input required maxLength={100} placeholder="담당자 이름" value={draft.owner} onChange={(e) => setDraft({ ...draft, owner: e.target.value })}/></label><label>진행 상태<select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Action['status'] })}><option value="open">미착수</option><option value="in_progress">진행 중</option><option value="done">완료</option></select></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setDraft(null)}>취소</button><button type="submit" className="primary-button" disabled={saving}>{saving ? '저장 중...' : '저장하기'}</button></div></form></section></div>}
    {chatOpen && <section className="chat-window" aria-label="품질 데이터 챗봇"><div className="chat-header"><span className="chat-header-icon"><Icon name="chat"/></span><div><strong>품질 데이터 어시스턴트</strong><small>데이터에 대해 무엇이든 물어보세요</small></div><button aria-label="챗봇 닫기" onClick={() => setChatOpen(false)}><Icon name="close" size={19}/></button></div><div className="chat-body"><div className="chat-date">QUALITY ASSISTANT</div>{messages.map((message, index) => <div key={index} className={`message ${message.role}`}><div className="message-bubble">{message.text}{message.headers && <div className="chat-table-wrap"><table><thead><tr>{message.headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>{message.rows?.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>}</div></div>)}{asking && <div className="message assistant"><div className="message-bubble">조회 중...</div></div>}<div className="suggestions">{['전체 품질 요약', '위험 배치 알려줘', '시정조치 현황'].map((text) => <button key={text} onClick={() => void ask(text)} disabled={asking}>{text} ↗</button>)}</div></div><form className="chat-input" onSubmit={(event) => { event.preventDefault(); void ask(question); }}><input aria-label="질문 입력" placeholder="품질 데이터에 대해 질문하세요" value={question} onChange={(event) => setQuestion(event.target.value)}/><button aria-label="질문 보내기" disabled={asking || !question.trim()}><Icon name="send" size={17}/></button></form><div className="chat-disclaimer">정해진 데이터 조회 질문을 지원합니다.</div></section>}
    <button className="chat-launcher" onClick={() => setChatOpen(!chatOpen)} aria-label={chatOpen ? '챗봇 닫기' : '챗봇 열기'}><Icon name={chatOpen ? 'close' : 'chat'} size={23}/>{!chatOpen && <span>무엇이든 물어보세요</span>}</button>
  </div>;
}
