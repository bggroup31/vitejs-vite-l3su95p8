import React, { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import {
  SectorConfig,
  DemandItem,
  CollaboratorProfile,
  FurnitureItem3D,
  AccessRoleLevel,
  AvatarStyleType,
  AvatarAnimationAction,
} from '../../types/building';
import { SingleFloorCampus3D } from './SingleFloorCampus3D';
import { executeAgentChatCommand } from '../../lib/agentActionEngine';
import { dbLogAgentAction } from '../../lib/boltDatabase';

interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  actionPerformed?: boolean;
}

export interface SceneViewportProps {
  sectors: SectorConfig[];
  selectedSectorId: string | null;
  onSelectSector: (sectorId: string | null) => void;
  demands: DemandItem[];
  onAddDemand: (d: Omit<DemandItem, 'id' | 'createdAt'>) => DemandItem;
  onUpdateDemand: (d: DemandItem) => void;
  onDeleteDemand: (id: string) => void;
  onForwardDemand: (id: string) => { demand: DemandItem; nextSector: SectorConfig } | null;
  collaborators: CollaboratorProfile[];
  onAddCollaborator: (c: Omit<CollaboratorProfile, 'id' | 'hiredAt'>) => CollaboratorProfile;
  onUpdateCollaborator: (c: CollaboratorProfile) => void;
  onRemoveCollaborator: (id: string) => void;
  furniture: FurnitureItem3D[];
  selectedFurnitureId: string | null;
  onSelectFurniture: (id: string | null) => void;
}

export const SceneViewport: React.FC<SceneViewportProps> = ({
  sectors,
  selectedSectorId,
  onSelectSector,
  demands,
  onAddDemand,
  onUpdateDemand,
  onDeleteDemand,
  onForwardDemand,
  collaborators,
  onAddCollaborator,
  onUpdateCollaborator,
  onRemoveCollaborator,
  furniture,
  selectedFurnitureId,
  onSelectFurniture,
}) => {
  const activeSector = useMemo(
    () => sectors.find((s) => s.id === selectedSectorId) || null,
    [sectors, selectedSectorId]
  );

  // Estado do Chat por Setor
  const [chatHistory, setChatHistory] = useState<Record<string, ChatMessage[]>>({});
  const [chatInput, setChatInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Estado da Nova Demanda Rápida
  const [newDemandTitle, setNewDemandTitle] = useState('');

  // Estado do Painel de RH (Haryana Gomes)
  const [rhTab, setRhTab] = useState<'equipe' | 'novo' | 'acessos'>('equipe');
  const [newMemberType, setNewMemberType] = useState<'pessoa_real' | 'agente_ia'>('pessoa_real');
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('');
  const [newMemberSector, setNewMemberSector] = useState('recepcao');
  const [newMemberAccess, setNewMemberAccess] = useState<AccessRoleLevel>('operador');
  const [newMemberSuit, setNewMemberSuit] = useState('#2563eb');
  const [newMemberStyle, setNewMemberStyle] = useState<AvatarStyleType>('executivo');
  const [newMemberAnim, setNewMemberAnim] = useState<AvatarAnimationAction>('digitando');
  const [rhFeedback, setRhFeedback] = useState<string | null>(null);

  const sectorDemands = useMemo(
    () => (activeSector ? demands.filter((d) => d.sectorId === activeSector.id) : []),
    [demands, activeSector]
  );

  const currentChatMessages = activeSector ? chatHistory[activeSector.id] || [] : [];

  // Envio de mensagem no chat com execução real + auditoria no Bolt Database
  const handleSendChatMessage = async (customText?: string) => {
    const textToSend = (customText ?? chatInput).trim();
    if (!textToSend || !activeSector || isSending) return;

    setIsSending(true);
    if (!customText) setChatInput('');

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatHistory((prev) => ({
      ...prev,
      [activeSector.id]: [...(prev[activeSector.id] || []), userMsg],
    }));

    const execution = executeAgentChatCommand(textToSend, {
      sector: activeSector,
      allSectors: sectors,
      demands,
      collaborators,
      onAddDemand,
      onUpdateDemand,
      onForwardDemand,
      onAddCollaborator,
      onUpdateCollaborator,
    });

    if (execution.log) {
      await dbLogAgentAction(execution.log);
    }

    const agentReply: ChatMessage = {
      id: `msg-${Date.now() + 1}`,
      sender: 'agent',
      text: execution.reply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actionPerformed: execution.actionPerformed,
    };

    setChatHistory((prev) => ({
      ...prev,
      [activeSector.id]: [...(prev[activeSector.id] || []), agentReply],
    }));
    setIsSending(false);
  };

  // Cadastro via Formulário de RH (Haryana Gomes)
  const handleCreateMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    if (newMemberType === 'pessoa_real' && !newMemberEmail.trim()) {
      setRhFeedback('Informe um e-mail válido para cadastrar Pessoa Real.');
      return;
    }

    const created = onAddCollaborator({
      name: newMemberName.trim(),
      email: newMemberType === 'pessoa_real' ? newMemberEmail.trim() : '',
      type: newMemberType,
      roleTitle:
        newMemberRole.trim() ||
        (newMemberType === 'pessoa_real' ? 'Colaborador BG Group' : 'Especialista Virtual IA'),
      sectorId: newMemberSector,
      presence: 'online',
      accessLevel: newMemberAccess,
      permissions: {
        mapa3d: true,
        criarDemandas: true,
        excluirDemandas: newMemberAccess === 'admin_master',
        aprovarFinanceiro: newMemberAccess === 'admin_master',
        acessoDrive: true,
        salaComandoNoc: newMemberAccess !== 'visualizador',
        gerenciarRh: newMemberAccess === 'admin_master',
      },
      skin: {
        suitColor: newMemberSuit,
        accentColor: '#38bdf8',
        style: newMemberStyle,
        animationAction: newMemberAnim,
      },
    });

    setRhFeedback(`✅ ${created.name} salvo(a) no Bolt Database e alocado(a) no 3D!`);
    setNewMemberName('');
    setNewMemberEmail('');
    setNewMemberRole('');
    setRhTab('equipe');
    setTimeout(() => setRhFeedback(null), 4000);
  };

  const togglePermission = (
    member: CollaboratorProfile,
    permKey: keyof CollaboratorProfile['permissions']
  ) => {
    onUpdateCollaborator({
      ...member,
      permissions: {
        ...member.permissions,
        [permKey]: !member.permissions[permKey],
      },
    });
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* BARRA SUPERIOR FLUTUANTE DE IDENTIDADE VISUAL */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 16,
          right: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
          zIndex: 25,
        }}
      >
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.92)',
            backdropFilter: 'blur(10px)',
            border: '1px solid #e2e8f0',
            borderRadius: '999px',
            padding: '7px 16px',
            boxShadow: '0 4px 16px rgba(15, 23, 42, 0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            pointerEvents: 'auto',
          }}
        >
          <span style={{ fontWeight: 800, fontSize: '12px', color: '#0f172a' }}>
            {activeSector
              ? `${activeSector.wingCode} • ${activeSector.name}`
              : 'SEDE DIGITAL 3D • CAMPUS INTEGRADO BG GROUP'}
          </span>
          {activeSector && (
            <button
              onClick={() => onSelectSector(null)}
              style={{
                border: 'none',
                background: '#e2e8f0',
                color: '#0f172a',
                borderRadius: '999px',
                padding: '3px 10px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Visão Geral
            </button>
          )}
        </div>

        <div
          style={{
            background: 'rgba(9, 17, 36, 0.92)',
            color: '#f8fafc',
            borderRadius: '999px',
            padding: '7px 14px',
            fontSize: '11px',
            fontWeight: 600,
            display: 'flex',
            gap: '12px',
            pointerEvents: 'auto',
          }}
        >
          <span>👥 {collaborators.length} Ativos</span>
          <span>📋 {demands.filter((d) => d.status !== 'concluido').length} Demandas</span>
        </div>
      </div>

      {/* CENA 3D PRINCIPAL */}
      <Canvas
        shadows
        camera={{ position: [0, 22, 24], fov: 42 }}
        onPointerMissed={() => {
          onSelectFurniture(null);
        }}
      >
        <color attach="background" args={['#dbeafe']} />
        <ambientLight intensity={0.75} />
        <directionalLight position={[18, 28, 16]} intensity={1.15} castShadow />
        <OrbitControls
          makeDefault
          maxPolarAngle={Math.PI / 2.15}
          minDistance={6}
          maxDistance={46}
        />
        <SingleFloorCampus3D
          sectors={sectors}
          members={collaborators}
          selectedSectorId={selectedSectorId}
          activeFlowSectorId={activeSector?.id || null}
          onSelectSector={(id) => onSelectSector(id)}
          furniture={furniture}
          selectedFurnitureId={selectedFurnitureId}
          onSelectFurniture={onSelectFurniture}
        />
      </Canvas>

      {/* COLUNA FLUTUANTE ESQUERDA (AGENTE + FILA OPERACIONAL / MÓDULO RH) */}
      {activeSector && (
        <div
          className="floating-left-stack"
          style={{
            position: 'absolute',
            top: 62,
            left: 16,
            bottom: 16,
            width: '340px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            overflowY: 'auto',
            zIndex: 30,
          }}
        >
          {/* Card do Agente / Gestor Responsável */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.96)',
              borderRadius: '14px',
              padding: '14px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '10px', fontWeight: 800, color: '#2563eb' }}>
                  {activeSector.wingCode} • RESPONSÁVEL
                </div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>
                  {activeSector.agentName}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>
                  {activeSector.agentRole}
                </div>
              </div>
              <a
                href={activeSector.driveFolderUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  background: '#eff6ff',
                  color: '#1d4ed8',
                  padding: '6px 10px',
                  borderRadius: '8px',
                  fontSize: '11px',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                📁 Drive
              </a>
            </div>

            {/* Botões de Ação Rápida no Chat */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '10px' }}>
              <button
                onClick={() => handleSendChatMessage('Status do setor')}
                style={{
                  padding: '5px 9px',
                  borderRadius: '7px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                📊 Status Live
              </button>
              <button
                onClick={() => handleSendChatMessage('Encaminhar demanda')}
                style={{
                  padding: '5px 9px',
                  borderRadius: '7px',
                  border: '1px solid #bfdbfe',
                  background: '#eff6ff',
                  color: '#1d4ed8',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                🚀 Avançar Fluxo
              </button>
              <button
                onClick={() => handleSendChatMessage('Concluir demanda')}
                style={{
                  padding: '5px 9px',
                  borderRadius: '7px',
                  border: '1px solid #bbf7d0',
                  background: '#f0fdf4',
                  color: '#15803d',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                🏁 Concluir Ativa
              </button>
            </div>
          </div>

          {/* MÓDULO ESPECIAL DE RECURSOS HUMANOS (HARYANA GOMES) */}
          {activeSector.id === 'rh' && (
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.97)',
                borderRadius: '14px',
                padding: '14px',
                border: '1px solid #fecdd3',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: 800, color: '#be123c' }}>
                  👥 RH DE AGENTES & PESSOAS
                </span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {(['equipe', 'novo', 'acessos'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setRhTab(tab)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: 'none',
                        fontSize: '10px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: rhTab === tab ? '#e11d48' : '#f1f5f9',
                        color: rhTab === tab ? '#fff' : '#475569',
                      }}
                    >
                      {tab === 'equipe' ? 'Locação' : tab === 'novo' ? '+ Novo' : 'Acessos'}
                    </button>
                  ))}
                </div>
              </div>

              {rhFeedback && (
                <div
                  style={{
                    fontSize: '11px',
                    padding: '6px 8px',
                    borderRadius: '6px',
                    background: '#f0fdf4',
                    color: '#166534',
                    fontWeight: 600,
                  }}
                >
                  {rhFeedback}
                </div>
              )}

              {/* ABA 1: LISTA & LOCAÇÃO POR SETOR */}
              {rhTab === 'equipe' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '220px', overflowY: 'auto' }}>
                  {collaborators.map((member) => (
                    <div
                      key={member.id}
                      style={{
                        padding: '8px',
                        borderRadius: '8px',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>
                            {member.type === 'pessoa_real' ? '👤' : '🤖'} {member.name}
                          </span>
                          <div style={{ fontSize: '10px', color: '#64748b' }}>
                            {member.roleTitle}
                            {member.type === 'pessoa_real' && member.email ? ` • ${member.email}` : ''}
                          </div>
                        </div>
                        {member.id !== 'COL-001' && member.id !== 'COL-002' && (
                          <button
                            onClick={() => onRemoveCollaborator(member.id)}
                            title="Remover cadastro"
                            style={{
                              border: 'none',
                              background: 'transparent',
                              color: '#ef4444',
                              cursor: 'pointer',
                              fontSize: '11px',
                            }}
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '10px', color: '#475569', fontWeight: 600 }}>
                          Sala 3D:
                        </span>
                        <select
                          value={member.sectorId}
                          onChange={(e) =>
                            onUpdateCollaborator({ ...member, sectorId: e.target.value })
                          }
                          style={{
                            flex: 1,
                            fontSize: '11px',
                            padding: '3px 6px',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            background: '#fff',
                          }}
                        >
                          {sectors.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.shortName}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ABA 2: CADASTRAR PESSOA REAL (COM E-MAIL) OU AGENTE IA */}
              {rhTab === 'novo' && (
                <form onSubmit={handleCreateMemberSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                    <button
                      type="button"
                      onClick={() => setNewMemberType('pessoa_real')}
                      style={{
                        padding: '6px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: newMemberType === 'pessoa_real' ? '#0f172a' : '#fff',
                        color: newMemberType === 'pessoa_real' ? '#fff' : '#0f172a',
                      }}
                    >
                      👤 Pessoa Real
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewMemberType('agente_ia');
                        setNewMemberEmail('');
                      }}
                      style={{
                        padding: '6px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: newMemberType === 'agente_ia' ? '#0f172a' : '#fff',
                        color: newMemberType === 'agente_ia' ? '#fff' : '#0f172a',
                      }}
                    >
                      🤖 Agente IA
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder="Nome completo"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    required
                    style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11px' }}
                  />

                  {newMemberType === 'pessoa_real' && (
                    <input
                      type="email"
                      placeholder="E-mail corporativo (obrigatório)"
                      value={newMemberEmail}
                      onChange={(e) => setNewMemberEmail(e.target.value)}
                      required
                      style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11px' }}
                    />
                  )}

                  <input
                    type="text"
                    placeholder="Cargo / Especialidade"
                    value={newMemberRole}
                    onChange={(e) => setNewMemberRole(e.target.value)}
                    style={{ padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11px' }}
                  />

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
                    <select
                      value={newMemberSector}
                      onChange={(e) => setNewMemberSector(e.target.value)}
                      style={{ padding: '6px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11px' }}
                    >
                      {sectors.map((s) => (
                        <option key={s.id} value={s.id}>
                          Ala: {s.shortName}
                        </option>
                      ))}
                    </select>

                    <select
                      value={newMemberAccess}
                      onChange={(e) => setNewMemberAccess(e.target.value as AccessRoleLevel)}
                      style={{ padding: '6px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11px' }}
                    >
                      <option value="operador">Operador</option>
                      <option value="gestor_setor">Gestor Setor</option>
                      <option value="admin_master">Admin Master</option>
                      <option value="visualizador">Visualizador</option>
                    </select>
                  </div>

                  {/* Customização da Skin 3D */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10px', color: '#475569' }}>
                    <span>Uniforme 3D:</span>
                    <input
                      type="color"
                      value={newMemberSuit}
                      onChange={(e) => setNewMemberSuit(e.target.value)}
                      style={{ width: '26px', height: '22px', border: 'none' }}
                    />
                    <select
                      value={newMemberStyle}
                      onChange={(e) => setNewMemberStyle(e.target.value as AvatarStyleType)}
                      style={{ flex: 1, padding: '4px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '10px' }}
                    >
                      <option value="executivo">Executivo</option>
                      <option value="cyber_operador">Cyber Tech</option>
                      <option value="especialista">Especialista</option>
                    </select>
                    <select
                      value={newMemberAnim}
                      onChange={(e) => setNewMemberAnim(e.target.value as AvatarAnimationAction)}
                      style={{ flex: 1, padding: '4px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '10px' }}
                    >
                      <option value="digitando">Digitando</option>
                      <option value="holograma">Holograma</option>
                      <option value="inspecao">Inspeção</option>
                      <option value="prontidao">Prontidão</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    style={{
                      padding: '8px',
                      borderRadius: '7px',
                      border: 'none',
                      background: '#e11d48',
                      color: '#fff',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Salvar no Banco & Alocar no 3D
                  </button>
                </form>
              )}

              {/* ABA 3: CONTROLE DE ACESSO RBAC */}
              {rhTab === 'acessos' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '220px', overflowY: 'auto' }}>
                  {collaborators.map((member) => (
                    <div
                      key={member.id}
                      style={{
                        padding: '8px',
                        borderRadius: '8px',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        fontSize: '11px',
                      }}
                    >
                      <div style={{ fontWeight: 700, marginBottom: '4px' }}>
                        {member.name} ({member.accessLevel})
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {(
                          [
                            ['criarDemandas', 'Demandas'],
                            ['aprovarFinanceiro', 'Financeiro'],
                            ['salaComandoNoc', 'NOC'],
                            ['gerenciarRh', 'RH'],
                          ] as const
                        ).map(([key, label]) => (
                          <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '10px' }}>
                            <input
                              type="checkbox"
                              checked={member.permissions[key]}
                              onChange={() => togglePermission(member, key)}
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Fila Operacional de Demandas do Setor */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.96)',
              borderRadius: '14px',
              padding: '14px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 800, color: '#0f172a' }}>
              📋 Fila Operacional ({sectorDemands.length})
            </div>

            <div style={{ display: 'flex', gap: '5px' }}>
              <input
                type="text"
                placeholder="Nova demanda rápida..."
                value={newDemandTitle}
                onChange={(e) => setNewDemandTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newDemandTitle.trim()) {
                    onAddDemand({
                      title: newDemandTitle.trim(),
                      client: 'BG Group Interno',
                      sectorId: activeSector.id,
                      status: 'em_andamento',
                      priority: 'normal',
                      notes: 'Criado via painel operacional.',
                    });
                    setNewDemandTitle('');
                  }
                }}
                style={{
                  flex: 1,
                  padding: '6px 8px',
                  borderRadius: '7px',
                  border: '1px solid #cbd5e1',
                  fontSize: '11px',
                }}
              />
              <button
                onClick={() => {
                  if (!newDemandTitle.trim()) return;
                  onAddDemand({
                    title: newDemandTitle.trim(),
                    client: 'BG Group Interno',
                    sectorId: activeSector.id,
                    status: 'em_andamento',
                    priority: 'normal',
                    notes: 'Criado via painel operacional.',
                  });
                  setNewDemandTitle('');
                }}
                style={{
                  padding: '6px 10px',
                  borderRadius: '7px',
                  border: 'none',
                  background: '#2563eb',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '11px',
                  cursor: 'pointer',
                }}
              >
                +
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '190px', overflowY: 'auto' }}>
              {sectorDemands.length === 0 ? (
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                  Nenhuma demanda ativa neste setor.
                </div>
              ) : (
                sectorDemands.map((dem) => (
                  <div
                    key={dem.id}
                    style={{
                      padding: '8px',
                      borderRadius: '8px',
                      background: dem.status === 'concluido' ? '#f0fdf4' : '#f8fafc',
                      border: '1px solid #e2e8f0',
                      fontSize: '11px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                      <span>{dem.id}</span>
                      <span
                        style={{
                          fontSize: '10px',
                          color: dem.status === 'concluido' ? '#16a34a' : '#d97706',
                        }}
                      >
                        {dem.status.toUpperCase()}
                      </span>
                    </div>
                    <div style={{ color: '#0f172a', margin: '3px 0' }}>{dem.title}</div>
                    <div style={{ display: 'flex', gap: '5px', marginTop: '4px' }}>
                      <button
                        onClick={() => onForwardDemand(dem.id)}
                        style={{
                          padding: '3px 7px',
                          borderRadius: '5px',
                          border: '1px solid #bfdbfe',
                          background: '#eff6ff',
                          color: '#1d4ed8',
                          fontSize: '10px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Encaminhar →
                      </button>
                      {dem.status !== 'concluido' && (
                        <button
                          onClick={() => onUpdateDemand({ ...dem, status: 'concluido' })}
                          style={{
                            padding: '3px 7px',
                            borderRadius: '5px',
                            border: '1px solid #bbf7d0',
                            background: '#dcfce7',
                            color: '#15803d',
                            fontSize: '10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          ✓ Concluir
                        </button>
                      )}
                      <button
                        onClick={() => onDeleteDemand(dem.id)}
                        style={{
                          marginLeft: 'auto',
                          border: 'none',
                          background: 'transparent',
                          color: '#ef4444',
                          fontSize: '10px',
                          cursor: 'pointer',
                        }}
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* CHAT FLUTUANTE À DIREITA COM EXECUÇÃO DE AÇÕES REAIS */}
      {activeSector && (
        <div
          className="floating-right-chat"
          style={{
            position: 'absolute',
            top: 62,
            right: 16,
            bottom: 16,
            width: '340px',
            background: 'rgba(9, 17, 36, 0.96)',
            backdropFilter: 'blur(12px)',
            borderRadius: '14px',
            border: '1px solid rgba(56, 189, 248, 0.28)',
            display: 'flex',
            flexDirection: 'column',
            color: '#f8fafc',
            boxShadow: '0 12px 32px rgba(2, 6, 23, 0.35)',
            zIndex: 30,
          }}
        >
          <div
            style={{
              padding: '12px 14px',
              borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#38bdf8' }}>
                💬 Chat Operacional • {activeSector.agentName}
              </div>
              <div style={{ fontSize: '10px', color: '#94a3b8' }}>
                Ações reais persistidas no Bolt Database
              </div>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              padding: '12px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            {currentChatMessages.length === 0 && (
              <div
                style={{
                  fontSize: '11px',
                  color: '#cbd5e1',
                  background: 'rgba(30, 41, 59, 0.8)',
                  padding: '10px',
                  borderRadius: '10px',
                  lineHeight: 1.5,
                }}
              >
                Olá! Sou <strong>{activeSector.agentName}</strong>. Experimente comandos reais:
                <br />• <code>Criar demanda: Revisar contrato</code>
                <br />• <code>Encaminhar demanda</code>
                <br />• <code>Cadastrar pessoa: Ana email ana@bggroup.com.br</code>
                <br />• <code>Status do setor</code>
              </div>
            )}

            {currentChatMessages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                  background:
                    msg.sender === 'user'
                      ? '#2563eb'
                      : msg.actionPerformed
                      ? 'rgba(16, 185, 129, 0.16)'
                      : '#1e293b',
                  border:
                    msg.sender === 'agent' && msg.actionPerformed
                      ? '1px solid rgba(52, 211, 153, 0.45)'
                      : 'none',
                  padding: '8px 11px',
                  borderRadius: '10px',
                  fontSize: '11.5px',
                  lineHeight: 1.45,
                  whiteSpace: 'pre-line',
                }}
              >
                <div>{msg.text}</div>
                <div
                  style={{
                    fontSize: '9px',
                    color: '#94a3b8',
                    marginTop: '4px',
                    textAlign: 'right',
                  }}
                >
                  {msg.timestamp}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChatMessage();
            }}
            style={{
              padding: '10px',
              borderTop: '1px solid rgba(148, 163, 184, 0.16)',
              display: 'flex',
              gap: '6px',
            }}
          >
            <input
              type="text"
              placeholder={`Comando para ${activeSector.agentName}...`}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              style={{
                flex: 1,
                padding: '8px 10px',
                borderRadius: '8px',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                background: '#0f172a',
                color: '#f8fafc',
                fontSize: '11.5px',
              }}
            />
            <button
              type="submit"
              disabled={isSending}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: 'none',
                background: '#38bdf8',
                color: '#091124',
                fontWeight: 800,
                fontSize: '11.5px',
                cursor: 'pointer',
              }}
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
};