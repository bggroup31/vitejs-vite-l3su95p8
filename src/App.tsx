import React, { useState, useEffect } from 'react';
import {
  INITIAL_SECTORS,
  INITIAL_DEMANDS,
  INITIAL_COLLABORATORS,
  INITIAL_FURNITURE,
  FURNITURE_CATALOG,
  PROCESS_PIPELINE,
} from './data/floorsData';
import {
  SectorConfig,
  DemandItem,
  CollaboratorProfile,
  FurnitureItem3D,
  FurnitureKind,
} from './types/building';
import {
  fetchInitialStateFromDb,
  dbUpsertDemand,
  dbDeleteDemand,
  dbUpsertMember,
  dbDeleteMember,
  boltDb,
} from './lib/boltDatabase';
import { SceneViewport } from './components/3d/SceneViewport';
import './styles.css';

export function App() {
  const [sectors] = useState<SectorConfig[]>(INITIAL_SECTORS);
  const [selectedSectorId, setSelectedSectorId] = useState<string | null>(null);
  const [demands, setDemands] = useState<DemandItem[]>(INITIAL_DEMANDS);
  const [collaborators, setCollaborators] = useState<CollaboratorProfile[]>(
    INITIAL_COLLABORATORS
  );
  const [furniture, setFurniture] = useState<FurnitureItem3D[]>(INITIAL_FURNITURE);
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);
  const [activeSidebarTab, setActiveSidebarTab] = useState<'alas' | 'editor'>('alas');
  const [dbSyncStatus, setDbSyncStatus] = useState<'loading' | 'connected' | 'local'>('loading');

  // Carrega dados persistidos do Bolt Database ao iniciar
  useEffect(() => {
    let active = true;
    fetchInitialStateFromDb().then((data) => {
      if (!active) return;
      setDemands(data.demands);
      setCollaborators(data.collaborators);
      setDbSyncStatus(boltDb ? 'connected' : 'local');
    });
    return () => {
      active = false;
    };
  }, []);

  // CRUD de Demandas + Persistência Bolt Database
  const handleAddDemand = (newDemand: Omit<DemandItem, 'id' | 'createdAt'>): DemandItem => {
    const id = `DEM-${Math.floor(100 + Math.random() * 900)}`;
    const createdAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const fullDemand: DemandItem = { ...newDemand, id, createdAt };
    setDemands((prev) => [fullDemand, ...prev]);
    dbUpsertDemand(fullDemand);
    return fullDemand;
  };

  const handleUpdateDemand = (updated: DemandItem) => {
    setDemands((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    dbUpsertDemand(updated);
  };

  const handleDeleteDemand = (id: string) => {
    setDemands((prev) => prev.filter((d) => d.id !== id));
    dbDeleteDemand(id);
  };

  const handleForwardDemand = (id: string) => {
    let result: { demand: DemandItem; nextSector: SectorConfig } | null = null;
    setDemands((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const currentIdx = PROCESS_PIPELINE.indexOf(d.sectorId);
        const nextSectorId =
          PROCESS_PIPELINE[(currentIdx + 1) % PROCESS_PIPELINE.length];
        const nextSector = sectors.find((s) => s.id === nextSectorId)!;
        const updated: DemandItem = {
          ...d,
          sectorId: nextSectorId,
          status: 'pendente',
        };
        dbUpsertDemand(updated);
        result = { demand: updated, nextSector };
        return updated;
      })
    );
    return result;
  };

  // CRUD de Colaboradores Reais e Agentes IA (RH) + Persistência Bolt Database
  const handleAddCollaborator = (
    collab: Omit<CollaboratorProfile, 'id' | 'hiredAt'>
  ): CollaboratorProfile => {
    const prefix = collab.type === 'pessoa_real' ? 'USR' : 'AGT';
    const id = `${prefix}-${String(collaborators.length + 1).padStart(3, '0')}`;
    const hiredAt = new Date().toISOString().split('T')[0];
    const fullMember: CollaboratorProfile = {
      ...collab,
      email: collab.type === 'pessoa_real' ? collab.email : '',
      id,
      hiredAt,
    };
    setCollaborators((prev) => [...prev, fullMember]);
    dbUpsertMember(fullMember);
    return fullMember;
  };

  const handleUpdateCollaborator = (updated: CollaboratorProfile) => {
    const sanitized: CollaboratorProfile = {
      ...updated,
      email: updated.type === 'pessoa_real' ? updated.email : '',
    };
    setCollaborators((prev) =>
      prev.map((c) => (c.id === sanitized.id ? sanitized : c))
    );
    dbUpsertMember(sanitized);
  };

  const handleRemoveCollaborator = (id: string) => {
    setCollaborators((prev) => prev.filter((c) => c.id !== id));
    dbDeleteMember(id);
  };

  // Edição do Escritório 3D (Mobiliário & Decoração)
  const targetSectorForFurniture = selectedSectorId || 'desenvolvimento';

  const handleAddFurniture = (kind: FurnitureKind) => {
    const catalogItem = FURNITURE_CATALOG.find((c) => c.kind === kind);
    if (!catalogItem) return;
    const newItem: FurnitureItem3D = {
      id: `FUR-${Date.now().toString().slice(-4)}`,
      sectorId: targetSectorForFurniture,
      kind,
      label: catalogItem.label,
      position: [
        Number(((Math.random() - 0.5) * 2.4).toFixed(2)),
        0,
        Number(((Math.random() - 0.5) * 2.0).toFixed(2)),
      ],
      rotationY: 0,
      color: catalogItem.defaultColor,
    };
    setFurniture((prev) => [...prev, newItem]);
    setSelectedFurnitureId(newItem.id);
  };

  const handleMoveFurniture = (dx: number, dz: number) => {
    if (!selectedFurnitureId) return;
    setFurniture((prev) =>
      prev.map((f) =>
        f.id === selectedFurnitureId
          ? {
              ...f,
              position: [
                Number((f.position[0] + dx).toFixed(2)),
                f.position[1],
                Number((f.position[2] + dz).toFixed(2)),
              ],
            }
          : f
      )
    );
  };

  const handleRotateFurniture = () => {
    if (!selectedFurnitureId) return;
    setFurniture((prev) =>
      prev.map((f) =>
        f.id === selectedFurnitureId
          ? { ...f, rotationY: f.rotationY + Math.PI / 4 }
          : f
      )
    );
  };

  const handleRecolorFurniture = (color: string) => {
    if (!selectedFurnitureId) return;
    setFurniture((prev) =>
      prev.map((f) => (f.id === selectedFurnitureId ? { ...f, color } : f))
    );
  };

  const handleDeleteFurniture = () => {
    if (!selectedFurnitureId) return;
    setFurniture((prev) => prev.filter((f) => f.id !== selectedFurnitureId));
    setSelectedFurnitureId(null);
  };

  const selectedFurniture = furniture.find((f) => f.id === selectedFurnitureId) || null;

  return (
    <div
      className="app-shell"
      style={{
        display: 'flex',
        width: '100vw',
        height: '100vh',
        background: '#f1f5f9',
        color: '#0f172a',
        overflow: 'hidden',
      }}
    >
      {/* SIDEBAR ESQUERDA BG GROUP */}
      <aside
        style={{
          width: '250px',
          background: '#091124',
          borderRight: '1px solid rgba(56, 189, 248, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          padding: '14px 12px',
          gap: '8px',
          zIndex: 40,
          color: '#f8fafc',
        }}
      >
        <div
          style={{
            padding: '4px 6px 12px',
            borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{
                fontSize: '14px',
                fontWeight: 800,
                color: '#38bdf8',
                letterSpacing: '0.06em',
              }}
            >
              BG GROUP 3D
            </span>
            <span
              style={{
                fontSize: '10px',
                padding: '2px 7px',
                borderRadius: '999px',
                background:
                  dbSyncStatus === 'connected'
                    ? 'rgba(16, 185, 129, 0.18)'
                    : 'rgba(56, 189, 248, 0.16)',
                color: dbSyncStatus === 'connected' ? '#34d399' : '#38bdf8',
                fontWeight: 700,
              }}
            >
              {dbSyncStatus === 'connected'
                ? 'DB Live'
                : dbSyncStatus === 'loading'
                ? 'Sync...'
                : 'Local'}
            </span>
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '3px' }}>
            Sede Digital • Agentes & Operações
          </div>
        </div>

        {/* Alternador Alas vs Editor de Escritório */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '4px',
            background: '#0f172a',
            padding: '4px',
            borderRadius: '8px',
          }}
        >
          <button
            onClick={() => setActiveSidebarTab('alas')}
            style={{
              padding: '6px',
              fontSize: '11px',
              fontWeight: 700,
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              background: activeSidebarTab === 'alas' ? '#2563eb' : 'transparent',
              color: activeSidebarTab === 'alas' ? '#ffffff' : '#94a3b8',
            }}
          >
            🏢 Alas (8)
          </button>
          <button
            onClick={() => setActiveSidebarTab('editor')}
            style={{
              padding: '6px',
              fontSize: '11px',
              fontWeight: 700,
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              background: activeSidebarTab === 'editor' ? '#2563eb' : 'transparent',
              color: activeSidebarTab === 'editor' ? '#ffffff' : '#94a3b8',
            }}
          >
            🛋️ Escritório
          </button>
        </div>

        {activeSidebarTab === 'alas' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
            <button
              className={`nav-sidebar-btn ${selectedSectorId === null ? 'active' : ''}`}
              onClick={() => setSelectedSectorId(null)}
            >
              <span>🗺️</span>
              <span style={{ flex: 1, textAlign: 'left' }}>Visão Geral Campus</span>
            </button>

            <div
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#64748b',
                padding: '8px 6px 2px',
                textTransform: 'uppercase',
              }}
            >
              Setores & Agentes
            </div>

            {sectors.map((sector) => {
              const teamCount = collaborators.filter((c) => c.sectorId === sector.id).length;
              const openDemands = demands.filter(
                (d) => d.sectorId === sector.id && d.status !== 'concluido'
              ).length;
              return (
                <button
                  key={sector.id}
                  className={`nav-sidebar-btn ${
                    selectedSectorId === sector.id ? 'active' : ''
                  }`}
                  onClick={() => setSelectedSectorId(sector.id)}
                >
                  <span>{sector.icon}</span>
                  <span style={{ flex: 1, textAlign: 'left' }}>{sector.shortName}</span>
                  {openDemands > 0 && (
                    <span
                      title="Demandas ativas"
                      style={{
                        fontSize: '10px',
                        background: 'rgba(245, 158, 11, 0.22)',
                        color: '#fbbf24',
                        padding: '1px 5px',
                        borderRadius: '999px',
                        fontWeight: 700,
                      }}
                    >
                      {openDemands}
                    </span>
                  )}
                  <span
                    title="Equipe alocada"
                    style={{
                      fontSize: '10px',
                      background: 'rgba(56, 189, 248, 0.16)',
                      padding: '1px 6px',
                      borderRadius: '999px',
                      color: '#38bdf8',
                    }}
                  >
                    {teamCount}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>
              Inserindo em:{' '}
              <strong style={{ color: '#38bdf8' }}>
                {sectors.find((s) => s.id === targetSectorForFurniture)?.shortName}
              </strong>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '5px' }}>
              {FURNITURE_CATALOG.map((item) => (
                <button
                  key={item.kind}
                  onClick={() => handleAddFurniture(item.kind)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '7px 9px',
                    borderRadius: '7px',
                    border: '1px solid rgba(148, 163, 184, 0.18)',
                    background: '#0f172a',
                    color: '#f8fafc',
                    fontSize: '11px',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span>{item.icon}</span>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  <span style={{ color: '#38bdf8', fontWeight: 700 }}>+</span>
                </button>
              ))}
            </div>

            {selectedFurniture && (
              <div
                style={{
                  marginTop: '6px',
                  padding: '10px',
                  borderRadius: '8px',
                  background: '#1e293b',
                  border: '1px solid #38bdf8',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#38bdf8' }}>
                  Selecionado: {selectedFurniture.label}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
                  <button className="mini-ctrl-btn" onClick={() => handleMoveFurniture(-0.35, 0)}>← X</button>
                  <button className="mini-ctrl-btn" onClick={() => handleMoveFurniture(0.35, 0)}>X →</button>
                  <button className="mini-ctrl-btn" onClick={() => handleMoveFurniture(0, -0.35)}>↑ Z</button>
                  <button className="mini-ctrl-btn" onClick={() => handleMoveFurniture(0, 0.35)}>↓ Z</button>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button className="mini-ctrl-btn" style={{ flex: 1 }} onClick={handleRotateFurniture}>
                    ↻ Girar 45°
                  </button>
                  <input
                    type="color"
                    value={selectedFurniture.color}
                    onChange={(e) => handleRecolorFurniture(e.target.value)}
                    title="Cor do móvel"
                    style={{ width: '32px', height: '26px', border: 'none', cursor: 'pointer' }}
                  />
                  <button
                    className="mini-ctrl-btn"
                    style={{ background: '#dc2626', color: '#fff' }}
                    onClick={handleDeleteFurniture}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* VIEWPORT 3D + PAINEIS FLUTUANTES + CHAT COM AÇÕES REAIS */}
      <main style={{ flex: 1, position: 'relative', height: '100%' }}>
        <SceneViewport
          sectors={sectors}
          selectedSectorId={selectedSectorId}
          onSelectSector={setSelectedSectorId}
          demands={demands}
          onAddDemand={handleAddDemand}
          onUpdateDemand={handleUpdateDemand}
          onDeleteDemand={handleDeleteDemand}
          onForwardDemand={handleForwardDemand}
          collaborators={collaborators}
          onAddCollaborator={handleAddCollaborator}
          onUpdateCollaborator={handleUpdateCollaborator}
          onRemoveCollaborator={handleRemoveCollaborator}
          furniture={furniture}
          selectedFurnitureId={selectedFurnitureId}
          onSelectFurniture={setSelectedFurnitureId}
        />
      </main>
    </div>
  );
}

export default App;