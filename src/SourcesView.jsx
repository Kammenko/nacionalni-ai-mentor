import { LIBRARY } from './data';

const STATUS = {
  ok: { label: '✓ Verifikovan', cls: 'st-ok' },
  review: { label: '◔ U proveri', cls: 'st-review' },
  pending: { label: '○ Čeka ugovor', cls: 'st-pending' },
};

export default function SourcesView({ t }) {
  const verified = LIBRARY.filter((l) => l.status === 'ok').length;
  return (
    <div className="feed-page">
      <div className="feed-inner">
        <h1 className="page-title">{t('Izvori i udžbenici')}</h1>
        <p className="page-sub">
          {t('Mentor odgovara isključivo na osnovu odobrenih udžbenika, zbirki i nastavnog programa. Svaki odgovor sadrži citat sa tačnom stranicom.')}
        </p>

        <div className="stat-row">
          <div className="stat"><div className="stat-n">{LIBRARY.length}</div><div className="muted small">{t('izvora u biblioteci')}</div></div>
          <div className="stat"><div className="stat-n ok">{verified}</div><div className="muted small">{t('verifikovano')}</div></div>
          <div className="stat"><div className="stat-n">100%</div><div className="muted small">{t('odgovora sa citatom')}</div></div>
          <div className="stat"><div className="stat-n">0</div><div className="muted small">{t('podataka van škole')}</div></div>
        </div>

        <div className="lib">
          <div className="lib-head">
            <span>{t('Naziv izvora')}</span><span>{t('Izdavač')}</span><span>{t('Predmet')}</span><span>{t('Tip')}</span><span>{t('Status')}</span>
          </div>
          {LIBRARY.map((l) => (
            <div key={l.title} className="lib-row">
              <span className="lib-title">📄 {t(l.title)}<span className="muted xs"> · {t(l.pages)}</span></span>
              <span>{t(l.publisher)}</span>
              <span><span className={`badge subj s-${l.subject.toLowerCase().split(' ')[0]}`}>{t(l.subject)}</span></span>
              <span className="muted">{t(l.type)}</span>
              <span><span className={`status ${STATUS[l.status].cls}`}>{t(STATUS[l.status].label)}</span></span>
            </div>
          ))}
        </div>

        <div className="info-grid">
          <div className="info-card">
            <div className="info-ic">🤝</div>
            <h3>{t('Partnerstva sa izdavačima')}</h3>
            <p>{t('PDF udžbenici se koriste uz saglasnost izdavača (Zavod za udžbenike, Klett, Novi Logos). Mentor citira kratke odlomke sa brojem strane i ne deli cele dokumente.')}</p>
          </div>
          <div className="info-card">
            <div className="info-ic">🏫</div>
            <h3>{t('Lokalno čuvanje u školi')}</h3>
            <p>{t('Materijali, indeks i istorija razgovora čuvaju se na serveru OŠ „Dositej Obradović". Ništa se ne šalje spoljnim servisima, a sesije u Zajedničkim objavama su anonimne.')}</p>
          </div>
          <div className="info-card">
            <div className="info-ic">👨‍👩‍👧</div>
            <h3>{t('Saglasnost roditelja')}</h3>
            <p>{t('Za učenike mlađe od 15 godina pristup se aktivira tek uz pisanu saglasnost roditelja. Roditelj u svakom trenutku može zatražiti brisanje podataka.')}</p>
            <div className="consent">{t('✓ Saglasnost za Marka P. evidentirana · 02.09.2026.')}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
