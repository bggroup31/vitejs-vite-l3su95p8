import { FloorConfig } from '../../types/building';
import { PROCESS_PIPELINE, STATUS_META } from '../../data/floorsData';

export function CentralDashboard({
  floors,
  onOpenFloor,
  onOpenCommand,
  onSimulate,
}: {
  floors: FloorConfig[];
  onOpenFloor: (floorId: number) => void;
  onOpenCommand: () => void;
  onSimulate: () => void;
}) {
  const safeFloors = Array.isArray(floors) ? floors : [];
  const activeSectors = safeFloors.length;
  const totalAgents = safeFloors.reduce(
    (sum, f) => sum + (Array.isArray(f.agents) ? f.agents.length : 1),
    0
  );
  const totalDemands = safeFloors.reduce(
    (sum, f) => sum + (typeof f.activeDemands === 'number' ? f.activeDemands : 0),
    0
  );

  return (
    <main className="dashboard-scroll">
      <div className="dashboard-container">
        {/* Banner Hero Azul-Marinho ("Olá, BG.") */}
        <section className="hero-banner">
          <div className="hero-top">
            <div>
              <span className="hero-kicker">PAINEL CENTRAL</span>
              <h1>Olá, BG.</h1>
              <p>
                Acompanhe os setores, converse com os agentes e veja o que está
                acontecendo no escritório.
              </p>
            </div>
            <div className="hero-actions">
              <button className="hero-btn" onClick={onSimulate}>
                Atualizar Telemetria
              </button>
              <button className="hero-btn primary" onClick={onOpenCommand}>
                Abrir Sala de Comando
              </button>
            </div>
          </div>

          <div className="hero-metrics">
            <div className="metric-box">
              <span>Setores atuando para você</span>
              <strong>
                {activeSectors} de {safeFloors.length}
              </strong>
            </div>
            <div className="metric-box">
              <span>Agentes de IA no escritório</span>
              <strong>{totalAgents}</strong>
            </div>
            <div className="metric-box">
              <span>Demandas ativas no fluxo</span>
              <strong>{totalDemands}</strong>
            </div>
          </div>
        </section>

        {/* Seção Navegue pelo Escritório — Grade de Setores */}
        <section className="sectors-section">
          <div className="section-header">
            <div>
              <span className="section-kicker">NAVEGUE PELO ESCRITÓRIO</span>
              <h2>Setores</h2>
            </div>
            <span className="live-indicator">
              ● {totalDemands} demandas em andamento
            </span>
          </div>

          <div className="sectors-grid">
            {safeFloors.map((floor) => {
              const st = STATUS_META[floor.status] ?? STATUS_META.ok;
              const agentCount = Array.isArray(floor.agents)
                ? floor.agents.length
                : 1;
              const demandsCount =
                typeof floor.activeDemands === 'number'
                  ? floor.activeDemands
                  : 0;

              return (
                <article
                  key={floor.id}
                  className="sector-card"
                  onClick={() => onOpenFloor(floor.id)}
                >
                  <div
                    className="sector-thumb"
                    style={{
                      background: `linear-gradient(135deg, #0f1f3d 0%, ${
                        floor.accentColor || '#38bdf8'
                      }44 100%)`,
                    }}
                  >
                    <span className="floor-tag">{floor.code}</span>
                    <span
                      className="sector-badge"
                      style={{ background: st.bg, color: st.text }}
                    >
                      {st.label}
                    </span>
                    <div className="mini-iso-grid" />
                  </div>

                  <div className="sector-body">
                    <div className="sector-title-row">
                      <h3>{floor.name}</h3>
                      <span className="arrow">›</span>
                    </div>
                    <p>{floor.subtitle || floor.agentName}</p>
                    <div className="sector-footer">
                      <span>{agentCount} agente(s) IA</span>
                      <span>{demandsCount} demandas ativas</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Seção Inferior: "O que está acontecendo agora" (Mapa ao vivo) */}
        <section className="live-map-section">
          <div className="live-map-header">
            <div>
              <span className="section-kicker">OPERAÇÃO AO VIVO</span>
              <h2>O que está acontecendo agora</h2>
            </div>
            <span className="live-pill">● AO VIVO</span>
          </div>

          <div className="live-map-canvas">
            <div className="pipeline-track">
              {PROCESS_PIPELINE.map((step, i) => (
                <div key={step} className="pipeline-node">
                  <span className="node-index">{i + 1}</span>
                  <span>{step}</span>
                </div>
              ))}
            </div>

            <div className="live-floor-nodes">
              {safeFloors.map((f) => {
                const st = STATUS_META[f.status] ?? STATUS_META.ok;
                return (
                  <button
                    key={f.id}
                    className="live-desk-chip"
                    onClick={() => onOpenFloor(f.id)}
                  >
                    <span
                      className="desk-status"
                      style={{ background: st.bg }}
                    >
                      {f.shortName || f.name}
                    </span>
                    <small>{f.agentName}</small>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}