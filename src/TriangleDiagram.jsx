export default function TriangleDiagram({ highlight }) {
  return (
    <svg className={`triangle ${highlight ? 'hl' : ''}`} viewBox="0 0 170 130" role="img" aria-label="Pravougli trougao sa katetama a, b i hipotenuzom c">
      <polygon points="30,105 150,105 30,20" className="tri-fill" />
      <line x1="30" y1="105" x2="30" y2="20" className="tri-leg" />
      <line x1="30" y1="105" x2="150" y2="105" className="tri-leg" />
      <line x1="30" y1="20" x2="150" y2="105" className="tri-hyp" />
      <path d="M30,93 L42,93 L42,105" className="tri-right" />
      <text x="16" y="66" className="tri-lbl">a</text>
      <text x="86" y="121" className="tri-lbl">b</text>
      <text x="94" y="56" className="tri-lbl hyp">c</text>
      <circle cx="30" cy="105" r="2.2" className="tri-pt" />
      <circle cx="150" cy="105" r="2.2" className="tri-pt" />
      <circle cx="30" cy="20" r="2.2" className="tri-pt" />
    </svg>
  );
}
