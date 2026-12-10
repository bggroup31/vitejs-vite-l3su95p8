import { FloorConfig } from '../../types/building';
import { STATUS_META } from '../../data/floorsData';

export function FloorSidebar({
  floors,
  selectedFloorId,
  onSelectFloor,
}: {
  floors: FloorConfig[];
  selectedFloorId: number | null;
  onSelectFloor: (id: number) => void;
}) {
  return (
    <aside className="hud left-floors">
      {[...floors].reverse().map((f) => {
        const st = STATUS_META[f.status];
        return (
          <button
            key={f.id}
            className={`floor-btn ${selectedFloorId === f.id ? 'active' : ''}`}
            onClick={() => onSelectFloor(f.id)}
          >
            <div className="floor-meta">
              <span className="floor-name">
                {f.code} • {f.name}
              </span>
              <span className="floor-agent">{f.agent}</span>
            </div>
            <span
              className="dot"
              style={{ background: st.color, boxShadow: `0 0 8px ${st.color}` }}
            />
          </button>
        );
      })}
    </aside>
  );
}