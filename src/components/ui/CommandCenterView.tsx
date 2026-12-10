import { FloorConfig, FloorStatus } from '../../types/building';
import { STATUS_META } from '../../data/floorsData';

export function CommandCenterView({
  floors,
  onChangeStatus,
  onOpenFloor3D,
}: {
  floors: FloorConfig[];
  onChangeStatus: (floorId: number, status: FloorStatus) => void;
  onOpenFloor3D: (floorId: number) => void;
}) {
  const alerts = floors.filter((f) => f.status === 'crit' || f.status === 'warn');

  return (
    <main className="dashboard-scroll">
      <div className="dashboard-container">
        <section className="hero-banner">
          <span className="hero-kicker">COBERTURA • ÁREA DO PROPRIETÁRIO</span>
          <h1>Sala de Comando BG GROUP (NOC)</h1>
          <p>
            Assistente Central <strong>BG AI</strong> monitorando gargalos,
            prazos, aprovações e performance de todos os andares em tempo real.
          </p>
        </section>

        <section className="noc-summary-card">
          <h3>Diagnóstico Executivo — BG AI</h3>
          {alerts.length > 0 ? (
            <p>
              Atenção: gargalos detectados em{' '}
              <strong>{alerts.map((a) => `${a.code} (${a.name})`).join(', ')}</strong>.
              Clique em um setor abaixo para entrar no ambiente 3D ou ajustar o
              status operacional.
            </p>
          ) : (
            <p>Todos os setores estão operando dentro do SLA normal.</p>
          )}
        </section>

        <div className="noc-table-card">
          {floors.map((f) => {
            const st = STATUS_META[f.status];
            return (
              <div key={f.id} className="noc-row">
                <div>
                  <strong>
                    {f.code} — {f.name}
                  </strong>
                  <div className="noc-sub">
                    Agente: {f.agentName} • {f.activeDemands} demandas ({f.delayCount} em atraso)
                  </div>
                </div>

                <div className="noc-controls">
                  <span
                    className="sector-badge"
                    style={{ background: st.bg, color: st.text }}
                  >
                    {st.label}
                  </span>
                  {(['ok', 'warn', 'crit', 'pend'] as FloorStatus[]).map((s) => (
                    <button
                      key={s}
                      className={`dot-btn ${f.status === s ? 'selected' : ''}`}
                      style={{ background: STATUS_META[s].dot }}
                      onClick={() => onChangeStatus(f.id, s)}
                      title={STATUS_META[s].label}
                    />
                  ))}
                  <button
                    className="btn-open-3d"
                    onClick={() => onOpenFloor3D(f.id)}
                  >
                    Entrar no 3D →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}