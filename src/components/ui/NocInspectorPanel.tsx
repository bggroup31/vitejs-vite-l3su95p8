import { FloorConfig, FloorStatus } from '../../types/building';
import { PROCESS_PIPELINE, STATUS_META } from '../../data/floorsData';

export function NocInspectorPanel({
  floors,
  selectedFloorId,
  onChangeStatus,
}: {
  floors: FloorConfig[];
  selectedFloorId: number | null;
  onChangeStatus: (floorId: number, status: FloorStatus) => void;
}) {
  const activeFloor =
    selectedFloorId !== null
      ? floors.find((f) => f.id === selectedFloorId)!
      : null;

  const totalTasks = floors.reduce((sum, f) => sum + f.tasks, 0);
  const totalDelays = floors.reduce((sum, f) => sum + f.delay, 0);
  const bottlenecks = floors.filter(
    (f) => f.status === 'crit' || f.status === 'warn'
  );
  const pendingApprovals = floors.filter((f) => f.status === 'pend').length;

  return (
    <aside className="hud right-inspector">
      <div>
        <div className="section-title">Inspetor do Setor</div>
        <div className="card">
          {activeFloor ? (
            <>
              <div className="row-between">
                <strong>
                  {activeFloor.code} — {activeFloor.name}
                </strong>
                <span>
                  {STATUS_META[activeFloor.status].emoji}{' '}
                  {STATUS_META[activeFloor.status].label}
                </span>
              </div>
              <div className="agent-tag">Agente: {activeFloor.agent}</div>
              <p>{activeFloor.desc}</p>
              <ul className="highlights">
                {activeFloor.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <div className="status-switcher">
                {(['ok', 'warn', 'crit', 'pend'] as FloorStatus[]).map((st) => (
                  <button
                    key={st}
                    className={activeFloor.status === st ? 'active' : ''}
                    onClick={() => onChangeStatus(activeFloor.id, st)}
                  >
                    {STATUS_META[st].emoji}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <strong>VISÃO GERAL — TORRE BG GROUP</strong>
              <div className="agent-tag">Orquestração: BG AI Central</div>
              <p>
                Clique em qualquer andar na torre 3D ou no menu lateral para
                inspecionar métricas, agentes e controles.
              </p>
            </>
          )}
        </div>
      </div>

      <div>
        <div className="section-title">Sala de Comando — NOC</div>
        <div className="kpi-grid">
          <div className="kpi">
            <strong>{totalTasks}</strong>
            <span>Projetos / Tarefas</span>
          </div>
          <div className="kpi">
            <strong>{totalDelays}</strong>
            <span>Em Atraso</span>
          </div>
          <div className="kpi">
            <strong>{bottlenecks.length}</strong>
            <span>Gargalos / Alertas</span>
          </div>
          <div className="kpi">
            <strong>{pendingApprovals}</strong>
            <span>Aguard. Aprovação</span>
          </div>
        </div>
      </div>

      <div>
        <div className="section-title">Diagnóstico BG AI</div>
        <div className="card">
          {bottlenecks.length > 0 ? (
            <p>
              <strong>Alerta BG AI:</strong> Gargalo detectado em{' '}
              {bottlenecks.map((b) => `${b.code} (${b.name})`).join(', ')}.
              Priorize revisão para liberar o fluxo até Entrega.
            </p>
          ) : (
            <p>
              <strong>Operação Estável:</strong> Todos os setores operam dentro
              do SLA esperado.
            </p>
          )}
        </div>
      </div>

      <div>
        <div className="section-title">Fluxo Visual de Processos</div>
        <div className="card">
          {PROCESS_PIPELINE.map((step, i) => (
            <span key={step} className="flow-pill">
              {i + 1}. {step}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}