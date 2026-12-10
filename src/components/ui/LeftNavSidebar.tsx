import { SectorConfig } from '../../types/building';
import { STATUS_META } from '../../data/floorsData';

export type ActiveTab =
  | { type: 'dashboard' }
  | { type: 'campus'; sectorId: number | null }
  | { type: 'command' };

export function LeftNavSidebar({
  sectors,
  activeTab,
  onSelectTab,
}: {
  sectors: SectorConfig[];
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}) {
  return (
    <aside className="left-nav">
      <div className="nav-brand">
        <div className="nav-logo">BG</div>
        <div>
          <strong>BG Group</strong>
          <span>Sede Digital 3D</span>
        </div>
      </div>

      <button
        type="button"
        className={`nav-item ${activeTab.type === 'dashboard' ? 'active' : ''}`}
        onClick={() => onSelectTab({ type: 'dashboard' })}
      >
        <span className="nav-icon">⊞</span>
        <span className="nav-item-text">Painel central</span>
      </button>

      <button
        type="button"
        className={`nav-item ${
          activeTab.type === 'campus' && activeTab.sectorId === null
            ? 'active'
            : ''
        }`}
        onClick={() => onSelectTab({ type: 'campus', sectorId: null })}
      >
        <span className="nav-icon">🗺️</span>
        <span className="nav-item-text">Mapa 3D do Pavimento</span>
      </button>

      <div className="nav-section-label">SETORES</div>
      <div className="nav-list">
        {(sectors ?? []).map((sec) => {
          const isActive =
            activeTab.type === 'campus' && activeTab.sectorId === sec.id;
          const st = STATUS_META[sec.status] ?? STATUS_META.ok;
          const label = sec.shortName || sec.name || `Setor ${sec.id + 1}`;

          return (
            <button
              key={sec.id}
              type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelectTab({ type: 'campus', sectorId: sec.id })}
            >
              <span className="nav-icon">{sec.icon || '🏢'}</span>
              <span className="nav-item-text">{label}</span>
              <span
                className="nav-status-dot"
                style={{ background: st.dot }}
                title={st.label}
              />
            </button>
          );
        })}
      </div>

      <div className="nav-section-label">ADMINISTRAÇÃO</div>
      <button
        type="button"
        className={`nav-item ${activeTab.type === 'command' ? 'active' : ''}`}
        onClick={() => onSelectTab({ type: 'command' })}
      >
        <span className="nav-icon">⌘</span>
        <span className="nav-item-text">Sala de comando</span>
      </button>

      <div className="nav-footer">
        <div className="user-avatar">BG</div>
        <div>
          <strong>BG Group</strong>
          <span>Proprietário • NOC</span>
        </div>
      </div>
    </aside>
  );
}