import { useEffect, useRef } from 'react';
import { TAGS, CHIP_ORDER, DRAWER_ORDER, STARTERS, SOURCES, SAVED, findTag, stripTag } from './data';
import { cyrToLat } from './script';
import TriangleDiagram from './TriangleDiagram.jsx';

function Inline({ text, onCite, activeCite, t }) {
  const parts = t(text).split(/(\*\*[^*]+\*\*|\[\d\])/g);
  return parts.map((p, i) => {
    if (/^\[\d\]$/.test(p)) {
      const n = Number(p[1]);
      return (
        <button key={i} className={`cite ${activeCite === n ? 'on' : ''}`} onClick={() => onCite(n)} title={t(`${SOURCES[n].title} · ${SOURCES[n].loc}`)}>
          [{n}]
        </button>
      );
    }
    if (p.startsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
    return <span key={i}>{p}</span>;
  });
}

function MentorMessage({ msg, onCite, activeCite, onShare, t }) {
  const I = (txt) => <Inline text={txt} onCite={onCite} activeCite={activeCite} t={t} />;
  return (
    <div className="msg mentor">
      <div className="msg-avatar">🎓</div>
      <div className="msg-body">
        <div className="msg-head">
          <span className="msg-name">{t('AI Mentor')}</span>
          {msg.tag && <span className="mode-badge">{t(`Način: ${msg.tag}`)}</span>}
          <span className="muted xs">{t(`${msg.subject} · ${msg.topicTitle}`)}</span>
        </div>
        <div className="bubble">
          {msg.blocks.map((b, i) => {
            if (b.t === 'p') return <p key={i}>{I(b.text)}</p>;
            if (b.t === 'formula') return <div key={i} className="formula">{b.text}</div>;
            if (b.t === 'q') return (
              <div key={i} className="guide-q"><span className="q-label">🤔 {t(b.label)}</span><div>{I(b.text)}</div></div>
            );
            if (b.t === 'steps') return <ol key={i} className="steps">{b.items.map((s, j) => <li key={j}>{I(s)}</li>)}</ol>;
            if (b.t === 'list') return <ul key={i} className="blist">{b.items.map((s, j) => <li key={j}>{I(s)}</li>)}</ul>;
            if (b.t === 'tip') return <div key={i} className="tip">💡 {I(b.text)}</div>;
            return null;
          })}
        </div>
        <div className="msg-foot">
          <span className="muted xs">
            {t('Izvori:')} {msg.cites.map((c) => (
              <button key={c} className="src-link" onClick={() => onCite(c)}>[{c}] {t(`${SOURCES[c].title}, ${SOURCES[c].loc.split(', ').pop()}`)}</button>
            ))}
          </span>
          <button className="btn-share" onClick={onShare}>{t('↗ Podeli sa drugima')}</button>
        </div>
      </div>
    </div>
  );
}

function UserMessage({ text, t }) {
  const tag = findTag(text);
  return (
    <div className="msg user">
      <div className="bubble user-bubble">
        {tag && <span className="tag-inline">{t(tag)}</span>}
        {t(stripTag(text))}
      </div>
    </div>
  );
}

function PromptLabel({ text, t }) {
  const tag = findTag(text);
  return <>{tag && <span className="tag-inline">{t(tag)}</span>}{t(stripTag(text))}</>;
}

export default function MentorView({ ctx }) {
  const {
    t, messages, input, setInput, sendMessage, drawerOpen, setDrawerOpen, insertTag, activeCite, onCite,
    typing, subject, grade, newSession, runSession, setView, shareFromChat, inputRef, feed,
  } = ctx;
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, typing]);

  const rawPartial = (input.match(/(?:^|\s)(@[a-zčćšđžа-шђјљњћџ-]*)$/i) || [])[1];
  const partial = rawPartial !== undefined ? cyrToLat(rawPartial).toLowerCase() : undefined;
  const matches = partial ? CHIP_ORDER.filter((tg) => tg.startsWith(partial)) : [];
  const activeTag = findTag(input);
  const cited = [...new Set(messages.flatMap((m) => m.cites || []))];
  const citedSorted = [...cited].sort((a, b) => a - b);
  const showDiagram = cited.includes(1);
  const questionCount = messages.filter((m) => m.role === 'user').length;

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
    if (e.key === 'Tab' && partial && matches.length) { e.preventDefault(); insertTag(matches[0]); }
  };

  return (
    <div className="mentor-layout">
      {/* ---------- Left sidebar ---------- */}
      <aside className="sidebar">
        <div className="side-label">{t('Navigacija')}</div>
        <button className="side-link active">💬 {t('Mentor (Ćaskanje)')}</button>
        <button className="side-link" onClick={() => setView('feed')}>👥 {t('Zajedničke objave')} <span className="side-count">{feed.length}</span></button>
        <button className="side-link" onClick={() => setView('sources')}>📚 {t('Udžbenici i PDF izvori')}</button>

        <div className="side-label mt">{t('Sačuvano iz objava')}</div>
        {SAVED.map((s) => (
          <button key={s.title} className="saved-card" onClick={() => runSession(s.prompt)}>
            <div className="saved-title">{t(s.title)}</div>
            <div className="saved-tag">{t(s.tag)}</div>
          </button>
        ))}
        <button className="btn-outline full" onClick={newSession}>{t('+ Nova sesija')}</button>

        <div className="side-foot">
          <div className="muted xs">{t(`Sesija: ${questionCount} ${questionCount === 1 ? 'pitanje' : 'pitanja'}`)}</div>
          <div className="muted xs">{t(`${grade} · ${subject}`)}</div>
        </div>
      </aside>

      {/* ---------- Center chat ---------- */}
      <section className="chat">
        <div className="chat-scroll">
          {messages.length === 0 ? (
            <div className="welcome">
              <h1>{t('Zdravo Marko! Ja sam tvoj AI Mentor 👋')}</h1>
              <p className="welcome-note">
                {t(`Pitaj me bilo šta iz gradiva za ${subject} (${grade}). Odgovaram isključivo na osnovu odobrenih školskih materijala, uvek navodim citate i vodim te kroz učenje – ja sam mentor za gradivo, a ne psiholog ni pedagog.`)}
              </p>
              <div className="starters">
                {STARTERS.map((s) => (
                  <button key={s} className="starter" onClick={() => sendMessage(s)}><PromptLabel text={s} t={t} /></button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((m) => m.role === 'user'
                ? <UserMessage key={m.id} text={m.text} t={t} />
                : <MentorMessage key={m.id} msg={m} onCite={onCite} activeCite={activeCite} onShare={shareFromChat} t={t} />)}
              {typing && (
                <div className="msg mentor">
                  <div className="msg-avatar">🎓</div>
                  <div className="typing"><span /><span /><span /> <em>{t('Mentor pretražuje udžbenik…')}</em></div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>

        <div className="composer-wrap">
          {drawerOpen && (
            <div className="tag-drawer">
              <div className="drawer-head">
                <div><strong>{t('Opisi tagova')}</strong> <span className="muted small">{t('· Načini učenja')}</span></div>
                <button className="icon-btn" onClick={() => setDrawerOpen(false)} aria-label={t('Zatvori')}>✕</button>
              </div>
              <div className="drawer-grid">
                {DRAWER_ORDER.map((tg) => (
                  <div key={tg} className={`drawer-card ${activeTag === tg ? 'sel' : ''}`}>
                    <div>
                      <div className="drawer-tag">{t(tg)}</div>
                      <div className="drawer-desc">{t(TAGS[tg])}</div>
                    </div>
                    <button className="btn-mini" onClick={() => insertTag(tg)}>{t('+ Ubaci')}</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {partial !== undefined && !drawerOpen && matches.length > 0 && (
            <div className="suggest">
              {matches.map((tg, i) => (
                <button key={tg} className={`suggest-item ${i === 0 ? 'first' : ''}`} onClick={() => insertTag(tg)}>
                  <strong>{t(tg)}</strong><span>{t(TAGS[tg])}</span>{i === 0 && <kbd>Tab</kbd>}
                </button>
              ))}
            </div>
          )}

          <div className="tagbar">
            {CHIP_ORDER.map((tg) => {
              const cls = partial !== undefined ? (tg.startsWith(partial) ? 'match' : 'dim') : activeTag === tg ? 'sel' : '';
              return <button key={tg} className={`chip ${cls}`} onClick={() => insertTag(tg)} title={t(TAGS[tg])}>{t(tg)}</button>;
            })}
            <button className={`chip-info ${drawerOpen ? 'on' : ''}`} onClick={() => setDrawerOpen(!drawerOpen)}>ⓘ {t('Opisi tagova')}</button>
          </div>

          <div className="composer">
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={t(`Postavi pitanje iz predmeta ${subject}... (kucaj @ za način učenja)`)}
            />
            <div className="composer-foot">
              <span className="helper">
                {t('Klikni tag ili kucaj @')} • <button className="link" onClick={newSession}>{t('Nova sesija')}</button> •{' '}
                <button className="link" onClick={shareFromChat}>{t('Podeli sa drugima')}</button>
              </span>
              <button className="btn-primary" disabled={!input.trim()} onClick={() => sendMessage(input)}>{t('Pošalji')}</button>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Right panel ---------- */}
      <aside className="sources-panel">
        <div className="panel-title">{t('Izvori i citati')}</div>
        <div className="muted small">{t(citedSorted.length ? `Korišćeno u ovoj sesiji · ${citedSorted.length} ${citedSorted.length === 1 ? 'izvor' : 'izvora'}` : 'Proverena literatura za 7. razred')}</div>

        {citedSorted.length === 0 ? (
          <div className="src-empty">
            <div className="src-empty-ic">📄</div>
            <div>{t('Izvori odgovora prikazuju se ovde.')}</div>
            <div className="muted xs">{t('Postavi pitanje, pa klikni na broj citata [1], [2]… u odgovoru da vidiš tačan ulomak iz gradiva.')}</div>
          </div>
        ) : (
          <>
            {citedSorted.map((id) => {
              const s = SOURCES[id];
              return (
                <button key={id} className={`src-card ${activeCite === id ? 'on' : ''}`} onClick={() => onCite(id)}>
                  <div className="src-title">{s.icon} {t(`${s.title} · ${s.publisher}`)}</div>
                  <div className="src-meta">{t(s.loc)}</div>
                  <div className="src-status"><span className="ok-dot">✓</span> {t(s.status)}</div>
                </button>
              );
            })}

            <div className="side-label mt">{t('Citirani delovi')}</div>
            {citedSorted.map((id) => (
              <div key={id} id={`cite-${id}`} className={`excerpt ${activeCite === id ? 'on' : ''}`}>
                <span className="excerpt-n">[{id}]</span>
                <div>
                  <div className="excerpt-text">„{t(SOURCES[id].excerpt)}"</div>
                  <div className="muted xs">{t(`${SOURCES[id].title} · ${SOURCES[id].loc.split(': ').pop()}`)}</div>
                </div>
              </div>
            ))}
          </>
        )}

        {showDiagram && (
          <>
            <div className="side-label mt">{t('Ilustracija iz udžbenika')}</div>
            <div className={`diagram-card ${activeCite === 1 ? 'on' : ''}`}>
              <TriangleDiagram highlight={activeCite === 1} />
              <div className="diagram-text">
                <div><strong>{t('Slika 7.12')}</strong> · {t('Pravougli trougao')}</div>
                <div className="muted xs">{t('Katete')} <b>a</b> {t('i')} <b>b</b> {t('zaklapaju prav ugao. Hipotenuza')} <b>c</b> {t('leži naspram pravog ugla i najduža je stranica.')}</div>
                <div className="mini-formula">c² = a² + b²</div>
              </div>
            </div>
          </>
        )}

        <div className="privacy">
          <span className="lock">🔒</span>
          <div>
            <div className="privacy-title">{t('Lokalna instanca škole')}</div>
            <div className="muted xs">{t('Podaci ostaju u školi · OŠ „Dositej Obradović"')}</div>
          </div>
        </div>
      </aside>
    </div>
  );
}
