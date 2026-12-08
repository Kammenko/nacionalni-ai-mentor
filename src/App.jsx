import { useState, useRef, useEffect } from 'react';
import { INITIAL_FEED, getMentorReply, DEMO_PROMPT, TAGS, TOPIC_LESSONS, stripTag, detectTopic } from './data';
import { makeT, cyrToLat } from './script';
import MentorView from './MentorView.jsx';
import FeedView from './FeedView.jsx';
import SourcesView from './SourcesView.jsx';
import DemoBar from './DemoBar.jsx';

let _id = 0;
const uid = () => `id${Date.now()}_${_id++}`;

export default function App() {
  const [script, setScript] = useState('cyr');
  const [view, setView] = useState('mentor');
  const [grade, setGrade] = useState('7. razred');
  const [subject, setSubject] = useState('Matematika');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeCite, setActiveCite] = useState(null);
  const [typing, setTyping] = useState(false);
  const [feed, setFeed] = useState(INITIAL_FEED);
  const [newCardId, setNewCardId] = useState(null);
  const [shareFocus, setShareFocus] = useState(false);
  const [modalCard, setModalCard] = useState(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareNote, setShareNote] = useState('');
  const [toast, setToast] = useState(null);
  const [demo, setDemo] = useState({ open: false, step: 0, auto: false });
  const [lastSession, setLastSession] = useState(null);

  const chatTimers = useRef([]);
  const demoTimers = useRef([]);
  const toastTimer = useRef(null);
  const inputRef = useRef(null);

  const t = makeT(script);

  useEffect(() => {
    document.title = t('Nacionalni AI Mentor · Tim T75');
    document.documentElement.lang = script === 'cyr' ? 'sr-Cyrl' : 'sr-Latn';
  }, [script]);

  const later = (fn, ms) => chatTimers.current.push(setTimeout(fn, ms));
  const clearChatTimers = () => { chatTimers.current.forEach(clearTimeout); chatTimers.current = []; };
  const clearDemoTimers = () => { demoTimers.current.forEach(clearTimeout); demoTimers.current = []; };

  const showToast = (msg) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };

  const focusInput = () => setTimeout(() => {
    const el = inputRef.current;
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }, 60);

  const scrollToCite = (n) => setTimeout(() => {
    document.getElementById(`cite-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 80);

  /* ---------- Chat actions ---------- */
  const newSession = () => {
    clearChatTimers();
    setMessages([]);
    setInput('');
    setActiveCite(null);
    setTyping(false);
    setDrawerOpen(false);
  };

  const sendMessage = (text, { delay = 750, onDone } = {}) => {
    const t = text.trim();
    if (!t) return;
    const reply = getMentorReply(t);
    setMessages((m) => [...m, { id: uid(), role: 'user', text: t }]);
    setInput('');
    setDrawerOpen(false);
    setTyping(true);
    later(() => {
      setMessages((m) => [...m, { id: uid(), role: 'mentor', ...reply }]);
      setTyping(false);
      setLastSession((s) => ({
        subject: reply.subject,
        grade,
        topic: reply.topicTitle,
        tag: reply.tag || s?.tag || '@vodi-me',
        questions: s && s.topic === reply.topicTitle ? s.questions + 1 : 1,
        sources: reply.cites.length,
        prompt: t,
      }));
      onDone && onDone();
    }, delay);
  };

  const runSession = (promptOrCard) => {
    setView('mentor');
    newSession();
    if (typeof promptOrCard === 'string') {
      sendMessage(promptOrCard);
      return;
    }
    const card = promptOrCard;
    if (card.grade) setGrade(card.grade);
    if (card.subject) setSubject(card.subject);

    let recreated = [];
    if (card.savedMessages && card.savedMessages.length) {
      recreated = card.savedMessages.map((m) => ({ ...m, id: uid() }));
    } else {
      const prompts = (card.sessionPrompts && card.sessionPrompts.length)
        ? card.sessionPrompts
        : [card.prompt];
      for (const p of prompts) {
        const reply = getMentorReply(p);
        recreated.push({ id: uid(), role: 'user', text: p });
        recreated.push({ id: uid(), role: 'mentor', ...reply });
      }
    }

    setMessages(recreated);
    const cites = [...new Set(recreated.flatMap((m) => m.cites || []))];
    setLastSession({
      subject: card.subject,
      grade: card.grade,
      topic: card.title,
      tag: card.tags?.[0] || '@vodi-me',
      questions: recreated.filter((m) => m.role === 'user').length,
      sources: cites.length,
      prompt: card.prompt,
    });
    showToast('▶ Sesija je učitana — možeš da nastaviš razgovor');
  };

  const insertTag = (tag) => {
    const shown = t(tag);
    setInput((prev) => {
      const partial = prev.match(/(^|\s)@[a-zčćšđžа-шђјљњћџ-]*$/i);
      if (partial) return prev.slice(0, prev.length - partial[0].length) + partial[1] + shown + ' ';
      let s = prev;
      const lead = s.match(/^@[a-zčćšđžа-шђјљњћџ-]+\s*/i);
      if (lead && TAGS[cyrToLat(lead[0].trim()).toLowerCase()]) s = s.slice(lead[0].length);
      return `${shown} ${s}`;
    });
    focusInput();
  };

  const onCite = (n) => {
    setActiveCite((c) => (c === n ? null : n));
    scrollToCite(n);
  };

  const shareFromChat = () => {
    setShareModalOpen(true);
  };

  /* ---------- Feed actions ---------- */
  const shareToFeed = (note) => {
    const s = lastSession || { subject: 'Matematika', grade: '7. razred', topic: 'Pitagorina teorema', tag: '@vodi-me', questions: 2, sources: 1, prompt: DEMO_PROMPT };
    const asked = messages.filter((m) => m.role === 'user').map((m) => stripTag(m.text)).filter(Boolean);
    const sessionQuestions = asked.length ? asked : [
      'Šta je Pitagorina teorema?',
      'Kako da nađem nepoznatu hipotenuzu u pravouglom trouglu?',
    ];
    const usedTags = [...new Set(messages.filter((m) => m.role === 'mentor' && m.tag).map((m) => m.tag))];
    const topicKey = detectTopic(s.prompt || s.topic);
    const card = {
      id: uid(), grade: s.grade, subject: s.subject, time: 'Upravo sada', author: 'Učenik (ti)',
      title: s.topic === 'Pitagorina teorema' ? 'Pitagorina teorema – vođeno do hipotenuze' : s.topic,
      tags: usedTags.length ? usedTags : [s.tag],
      summary: note?.trim() || 'Mentor me je kroz dva potpitanja doveo do formule c² = a² + b² i računanja hipotenuze, uz citat iz udžbenika.',
      questions: sessionQuestions.length, sources: Math.max(1, s.sources), sourceLabel: 'Zavod za udžbenike',
      prompt: s.prompt,
      sessionQuestions,
      savedMessages: messages.length ? messages.map((m) => ({ ...m })) : null,
      lessons: TOPIC_LESSONS[topicKey] || [s.topic],
      focus: sessionQuestions[sessionQuestions.length - 1],
    };
    setFeed((f) => [card, ...f]);
    setNewCardId(card.id);
    showToast('✓ Tvoja sesija je podeljena u Zajedničke objave');
  };

  const copyText = async (text) => {
    const val = t(text);
    try { await navigator.clipboard.writeText(val); }
    catch {
      const ta = document.createElement('textarea');
      ta.value = val; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
    }
    showToast('⧉ Prompt je kopiran');
  };

  /* ---------- Demo ---------- */
  const runDemoStep = (n) => {
    if (n === 1) {
      setView('mentor');
      newSession();
      setDrawerOpen(true);
      setInput(`${t('@vodi-me')} `);
      focusInput();
    } else if (n === 2) {
      setView('mentor');
      newSession();
      sendMessage(DEMO_PROMPT, { delay: 650, onDone: () => { setActiveCite(1); scrollToCite(1); } });
    } else if (n === 3) {
      setView('feed');
      setShareFocus(true);
      setTimeout(() => setShareFocus(false), 2400);
    }
    setDemo((d) => ({ ...d, open: true, step: n }));
  };

  const startDemo = () => {
    clearDemoTimers();
    setDemo({ open: true, step: 0, auto: false });
    runDemoStep(1);
  };

  const autoDemo = () => {
    clearDemoTimers();
    setDemo({ open: true, step: 0, auto: true });
    runDemoStep(1);
    demoTimers.current.push(setTimeout(() => runDemoStep(2), 3800));
    demoTimers.current.push(setTimeout(() => runDemoStep(3), 10500));
    demoTimers.current.push(setTimeout(() => setDemo((d) => ({ ...d, auto: false })), 10600));
  };

  const stopAuto = () => { clearDemoTimers(); setDemo((d) => ({ ...d, auto: false })); };
  const closeDemo = () => { clearDemoTimers(); setDemo({ open: false, step: 0, auto: false }); };

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setModalCard(null); setShareModalOpen(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const ctx = {
    script, t, grade, subject, messages, input, setInput, sendMessage, drawerOpen, setDrawerOpen,
    insertTag, activeCite, onCite, typing, newSession, runSession, setView, shareFromChat,
    inputRef, feed, lastSession, shareToFeed, setModalCard, copyText, newCardId, shareFocus,
  };

  const tabs = [
    { id: 'mentor', label: 'Mentor (Ćaskanje)', icon: '💬' },
    { id: 'feed', label: 'Zajedničke objave', icon: '👥', count: feed.length },
    { id: 'sources', label: 'Izvori & Udžbenici', icon: '📚' },
  ];

  return (
    <div className={`app ${demo.open ? 'with-demo' : ''}`}>
      <header className="topbar">
        <div className="brand">
          <div className="logo">🎓</div>
          <div>
            <div className="brand-title">{t('Nacionalni AI Mentor')}</div>
            <div className="brand-sub">{t('AI mentor oslonjen na gradivo · Tim T75')}</div>
          </div>
        </div>

        <div className="selectors">
          <select value={grade} onChange={(e) => setGrade(e.target.value)} aria-label={t('Razred')}>
            {['5. razred', '6. razred', '7. razred', '8. razred'].map((g) => <option key={g} value={g}>{t(g)}</option>)}
          </select>
          <select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label={t('Predmet')}>
            {['Matematika', 'Informatika', 'Fizika', 'Hemija'].map((s) => <option key={s} value={s}>{t(s)}</option>)}
          </select>
        </div>

        <nav className="tabs">
          {tabs.map((tab) => (
            <button key={tab.id} className={`tab ${view === tab.id ? 'active' : ''}`} onClick={() => setView(tab.id)}>
              <span className="tab-ic">{tab.icon}</span>{t(tab.label)}
              {tab.count != null && <span className="tab-count">{tab.count}</span>}
            </button>
          ))}
        </nav>

        <div className="top-right">
          <div className="script-toggle" role="group" aria-label={t('Pismo')}>
            <button className={script === 'cyr' ? 'on' : ''} onClick={() => setScript('cyr')} title="Српска ћирилица">Ћир</button>
            <button className={script === 'lat' ? 'on' : ''} onClick={() => setScript('lat')} title="Srpska latinica">Lat</button>
          </div>
          <button className={`btn-demo ${demo.open ? 'on' : ''}`} onClick={demo.open ? closeDemo : startDemo}>
            {demo.open ? t('■ Zaustavi demo') : t('▶ Pokreni demo')}
          </button>
          <span className="pill-local" title={t('Lokalni režim · Podaci ostaju u školi')}><span className="dot" />{t('Lokalni režim')}<span className="pill-long">{t(' · Podaci ostaju u školi')}</span></span>
          <div className="student">
            <div className="avatar">{t('MP')}</div>
            <div className="student-txt">
              <div className="student-name">{t('Učenik: Marko P.')}</div>
              <div className="student-school">{t('OŠ „Dositej Obradović"')}</div>
            </div>
          </div>
        </div>
      </header>

      <div className="banner">
        {t('⚠️ PoC: koristi se uzorak nastavnog programa i obrazovnih standarda i zvanični materijali • Lokalno čuvanje podataka')}
      </div>

      <main className="main">
        {view === 'mentor' && <MentorView ctx={ctx} />}
        {view === 'feed' && <FeedView ctx={ctx} />}
        {view === 'sources' && <SourcesView t={t} />}
      </main>

      {demo.open && (
        <DemoBar demo={demo} t={t} onStep={runDemoStep} onAuto={autoDemo} onStopAuto={stopAuto} onClose={closeDemo} />
      )}

      {modalCard && (
        <div className="modal-backdrop" onClick={() => setModalCard(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <div className="eyebrow">{t('Prompt sesije')}</div>
                <h3>{t(modalCard.title)}</h3>
              </div>
              <button className="icon-btn" onClick={() => setModalCard(null)} aria-label={t('Zatvori')}>✕</button>
            </div>
            <div className="badges">
              <span className="badge">{t(modalCard.grade)}</span>
              <span className={`badge subj s-${modalCard.subject.toLowerCase()}`}>{t(modalCard.subject)}</span>
              {modalCard.tags.map((tg) => <span key={tg} className="ftag">{t(tg)}</span>)}
            </div>
            <pre className="prompt-box">{t(modalCard.prompt)}</pre>
            <p className="muted small">
              {t(`Mentor će odgovarati isključivo na osnovu odobrenih udžbenika (${modalCard.sourceLabel}) i navesti citate.`)}
            </p>
            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => copyText(modalCard.prompt)}>{t('⧉ Kopiraj')}</button>
              <button className="btn-primary" onClick={() => { const p = modalCard.prompt; setModalCard(null); runSession(p); }}>
                {t('▶ Pokreni sesiju')}
              </button>
            </div>
          </div>
        </div>
      )}

      {shareModalOpen && (() => {
        const s = lastSession || { subject: 'Matematika', grade, topic: 'Pitagorina teorema', tag: '@vodi-me', questions: 2 };
        const submitShare = () => {
          shareToFeed(shareNote);
          setShareNote('');
          setShareModalOpen(false);
          setView('feed');
        };
        return (
          <div className="modal-backdrop" onClick={() => setShareModalOpen(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="modal-head">
                <div>
                  <div className="eyebrow">{t('Zajedničke objave')}</div>
                  <h3>{t('Podeli svoju sesiju učenja')}</h3>
                </div>
                <button className="icon-btn" onClick={() => setShareModalOpen(false)} aria-label={t('Zatvori')}>✕</button>
              </div>
              <div className="share-summary">
                <div className="share-ic">✎</div>
                <div>
                  <div className="share-h">{t('Aktivna sesija')}</div>
                  <div className="share-meta">{t(`${s.subject} · ${s.grade} · ${s.topic}`)} · <span className="tag-inline sm">{t(s.tag)}</span></div>
                </div>
              </div>
              <input
                className="share-input"
                autoFocus
                value={shareNote}
                onChange={(e) => setShareNote(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submitShare()}
                placeholder={t('Dodaj kratku belešku (npr. Kako sam uvežbao Pitagorinu teoremu...)')}
              />
              <div>
                <span className="safe-badge">🛡️ {t('Lokalno u školi · Anonimno za vršnjake')}</span>
              </div>
              <div className="modal-actions">
                <button className="btn-ghost" onClick={() => setShareModalOpen(false)}>{t('Otkaži')}</button>
                <button className="btn-primary" onClick={submitShare}>{t('Podeli sa drugima ↗')}</button>
              </div>
            </div>
          </div>
        );
      })()}

      {toast && <div className="toast" key={toast}>{t(toast)}</div>}
    </div>
  );
}
