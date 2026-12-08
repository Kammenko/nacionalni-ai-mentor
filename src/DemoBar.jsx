const STEPS = [
  {
    n: 1, short: 'Tag & Opis', title: 'Korak 1 — Tagovi i opisi',
    cue: 'Pokaži tagove kao „načine učenja". Otvoren je panel Opisi tagova, a u polje za pitanje ubačen je @vodi-me.',
  },
  {
    n: 2, short: 'Vođeni odgovor i citat [1]', title: 'Korak 2 — Vođeni odgovor i citat [1]',
    cue: 'Mentor ne daje gotov odgovor, već vodi kroz dva potpitanja. Citat [1] i crtež trougla su istaknuti desno – klikni [1] u odgovoru.',
  },
  {
    n: 3, short: 'Zajedničke objave', title: 'Korak 3 — Zajedničke objave',
    cue: 'Pregledaj podeljene sesije vršnjaka ili klikni „Pokreni sesiju" da pokreneš isti način učenja (svoju sesiju možeš podeliti direktno iz ćaskanja).',
  },
];

export default function DemoBar({ demo, t, onStep, onAuto, onStopAuto, onClose }) {
  const cur = STEPS.find((s) => s.n === demo.step);
  const next = demo.step < 3 ? demo.step + 1 : null;
  return (
    <div className="demo-bar" role="region" aria-label={t('Demo prezentacija')}>
      <div className="demo-top">
        <div className="demo-label"><span className="rec" /> {t('Demo prezentacija · Pitagorina teorema')}</div>
        <div className="demo-steps">
          {STEPS.map((s) => (
            <button key={s.n} className={`demo-step ${demo.step === s.n ? 'cur' : ''} ${demo.step > s.n ? 'done' : ''}`} onClick={() => onStep(s.n)}>
              <span className="demo-num">{demo.step > s.n ? '✓' : s.n}</span>{t(s.short)}
            </button>
          ))}
        </div>
        <button className="icon-btn light" onClick={onClose} aria-label={t('Zatvori demo')}>✕</button>
      </div>
      <div className="demo-main">
        <div className="demo-cue">
          <div className="demo-cue-title">{t(cur ? cur.title : 'Spremno za početak')}</div>
          <div className="demo-cue-text">🎤 {t(cur ? cur.cue : 'Klikni „Sledeći korak" da započneš prezentaciju.')}</div>
        </div>
        <div className="demo-actions">
          <button className="btn-dghost" disabled={demo.step <= 1} onClick={() => onStep(demo.step - 1)}>{t('◀ Nazad')}</button>
          {demo.auto
            ? <button className="btn-dghost" onClick={onStopAuto}>{t('❚❚ Pauza')}</button>
            : <button className="btn-dghost" onClick={onAuto}>{t('⟳ Auto (ceo tok)')}</button>}
          {next
            ? <button className="btn-demo-next" onClick={() => onStep(next)}>{t(`Sledeći korak ${next} ▶`)}</button>
            : <button className="btn-demo-next" onClick={() => onStep(1)}>{t('↺ Ponovi demo')}</button>}
        </div>
      </div>
    </div>
  );
}
