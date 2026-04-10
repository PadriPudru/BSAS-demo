export function DriverProposal({ proposal }) {
  const { avatar, name, meta, score, scoreColor, behaviours, insight, insightClass, current, proposed, deltas } = proposal
  return (
    <div className="adr-card">
      <div className="adr-head">
        <div className={`adr-av adr-av-${avatar}`}>👤</div>
        <div className="adr-info">
          <div className="adr-name">{name}</div>
          <div className="adr-meta">{meta}</div>
        </div>
        <div>
          <div className="adr-score-big" style={{ color: scoreColor }}>{score}</div>
          <div className="adr-score-lbl">Score hoy</div>
        </div>
      </div>
      <div className="adr-body">
        <div className="adr-section-lbl">Perfil detectado en la jornada</div>
        {behaviours.map((b, i) => (
          <div key={i} className="beh-row">
            <div className="beh-icon">{b.icon}</div>
            <div className="beh-lbl">{b.label}</div>
            <div className="beh-track">
              <div className="beh-fill" style={{ width: `${b.pct}%`, background: b.color }} />
            </div>
            <div className="beh-val" style={{ color: b.color }}>{b.text}</div>
          </div>
        ))}
        <div className={`insight-box ${insightClass}`}>
          <span className="ib-icon">{insight.icon}</span>
          <strong>Diagnóstico BSAS:</strong> {insight.text}
        </div>
        <div className="assign-compare">
          <div className="assign-box">
            <div className="ab-lbl">Ruta hoy</div>
            <div className="ab-route">{current.name}</div>
            <div className="ab-sub">{current.sub}</div>
          </div>
          <div className="assign-arrow">→</div>
          <div className="assign-box proposed">
            <div className="ab-lbl proposed">Propuesta mañana</div>
            <div className="ab-route" style={{ color: 'var(--aqua2)' }}>{proposed.name}</div>
            <div className="ab-sub">{proposed.sub}</div>
          </div>
        </div>
        <div className="assign-delta">
          {deltas.map((d, i) => (
            <div key={i} className="delta-row">
              <span className="delta-key">{d.key}</span>
              <span className={`delta-val ${d.up ? 'dv-up' : ''}`}>{d.val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
