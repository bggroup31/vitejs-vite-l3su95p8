interface TopHudProps {
  isOverview: boolean;
  showFlow: boolean;
  onSelectOverview: () => void;
  onToggleFlow: () => void;
  onSimulateTelemetry: () => void;
}

export function TopHud({
  isOverview,
  showFlow,
  onSelectOverview,
  onToggleFlow,
  onSimulateTelemetry,
}: TopHudProps) {
  return (
    <header className="hud top-bar">
      <div className="brand">
        <span className="brand-badge" />
        <div>
          <h1>BG GROUP • Sede Corporativa 3D</h1>
          <span>Ecossistema Digital &amp; Sala de Comando NOC</span>
        </div>
      </div>

      <div className="controls-row">
        <button
          className={isOverview ? 'active' : ''}
          onClick={onSelectOverview}
        >
          Torre Completa
        </button>
        <button onClick={onToggleFlow}>
          Fluxo: {showFlow ? 'Ligado' : 'Desligado'}
        </button>
        <button onClick={onSimulateTelemetry}>
          Simular Telemetria
        </button>
      </div>
    </header>
  );
}