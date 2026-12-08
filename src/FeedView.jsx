import { useState } from 'react';
import { cyrToLat } from './script';
import { buildStructuredPrompt, formatFullPromptText } from './data';

const FILTERS = ['Svi predmeti', 'Matematika', 'Informatika', 'Fizika', 'Hemija'];
const FILTER_IC = { Matematika: '📐', Informatika: '💻', Fizika: '🔭', Hemija: '⚗️' };
const TAG_COLOR = {
  '@vodi-me': 't-indigo', '@primer': 't-amber', '@ispitaj-me': 't-rose', '@korak-po-korak': 't-teal',
  '@detaljno': 't-blue', '@ukratko': 't-green', '@jednostavnije': 't-violet', '@ispravi-me': 't-orange',
};

export default function FeedView({ ctx }) {
  const { t, feed, runSession, copyText, newCardId } = ctx;
  const [filter, setFilter] = useState('Svi predmeti');
  const [q, setQ] = useState('');
  const [openIds, setOpenIds] = useState({});

  const togglePrompt = (id) => setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const query = cyrToLat(q.trim()).toLowerCase();
  const list = feed.filter((c) =>
    (filter === 'Svi predmeti' || c.subject === filter) &&
    (!query || cyrToLat([c.title, c.summary, c.subject, ...c.tags].join(' ')).toLowerCase().includes(query))
  );

  return (
    <div className="feed-page">
      <div className="feed-inner">
        <h1 className="page-title">{t('Zajedničke objave')}</h1>
        <p className="page-sub">
          {t('Pregledaj i isprobaj sesije koje su podelili tvoji vršnjaci. Klikni')} <strong>{t('Pokreni sesiju')}</strong> {t('da pokreneš isti način učenja nad gradivom.')}
        </p>

        <div className="filter-row">
          <div className="pills">
            {FILTERS.map((f) => (
              <button key={f} className={`pill ${filter === f ? 'active' : ''} p-${f.split(' ')[0].toLowerCase()}`} onClick={() => setFilter(f)}>
                {FILTER_IC[f] && <span>{FILTER_IC[f]}</span>} {t(f)}
              </button>
            ))}
          </div>
          <div className="search">
            <span>🔍</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Pretraži teme ili tagove...')} />
            {q && <button className="icon-btn sm" onClick={() => setQ('')}>✕</button>}
          </div>
        </div>

        {list.length === 0 ? (
          <div className="empty">{t(`Nema sesija za izabrani filter. Budi prvi koji će podeliti sesiju iz predmeta ${filter}! 🙂`)}</div>
        ) : (
          <div className="cards">
            {list.map((c) => {
              const isOpen = !!openIds[c.id];
              const sections = isOpen ? buildStructuredPrompt(c) : null;
              return (
                <article key={c.id} className={`card ${c.id === newCardId ? 'new' : ''}`}>
                  <div className="card-top">
                    <div className="badges">
                      <span className="badge">{t(c.grade)}</span>
                      <span className={`badge subj s-${c.subject.toLowerCase()}`}>{t(c.subject)}</span>
                      {c.id === newCardId && <span className="badge new-badge">{t('Novo')}</span>}
                    </div>
                    <span className="meta">{t(`${c.time} · ${c.author}`)}</span>
                  </div>
                  <h3 className="card-title">{t(c.title)}</h3>
                  <div className="ftags">{c.tags.map((tg) => <span key={tg} className={`ftag ${TAG_COLOR[tg] || ''}`}>{t(tg)}</span>)}</div>
                  <p className="card-sum">{t(c.summary)}</p>
                  <div className="card-stats">⏱ {t(`${c.questions} ${c.questions === 1 ? 'pitanje' : 'pitanja'}`)} · 📚 {t(`${c.sources} ${c.sources === 1 ? 'izvor' : 'izvora'} (${c.sourceLabel})`)}</div>
                  <div className="card-actions">
                    <button className="btn-primary sm" onClick={() => runSession(c.prompt)}>{t('▶ Pokreni sesiju')}</button>
                    <button className={`btn-ghost sm ${isOpen ? 'active-ghost' : ''}`} onClick={() => togglePrompt(c.id)}>
                      {isOpen ? t('👁 Sakrij prompt') : t('👁 Prikaži prompt')}
                    </button>
                    <span className="grow" />
                    <button className="btn-text" onClick={() => copyText(formatFullPromptText(c))}>{t('⧉ Kopiraj')}</button>
                  </div>

                  {isOpen && (
                    <div className="prompt-breakdown">
                      {sections.map((sec) => (
                        <div key={sec.key} className={`pb-block pb-${sec.key}`}>
                          <div className="pb-title">{t(sec.title)}</div>
                          <div className="pb-hint">{t(sec.hint)}</div>
                          <pre className="pb-body">{t(sec.body)}</pre>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
