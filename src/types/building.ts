export type FloorStatus = 'online' | 'busy' | 'attention' | 'offline';
export type CollaboratorType = 'agente_ia' | 'pessoa_real';
export type AccessRoleLevel = 'admin_master' | 'gestor_setor' | 'operador' | 'visualizador';
export type AvatarStyleType = 'executivo' | 'cyber_operador' | 'especialista';
export type AvatarAnimationAction = 'digitando' | 'holograma' | 'inspecao' | 'prontidao';

export type FurnitureKind =
  | 'mesa_executiva'
  | 'bancada_dev'
  | 'mesa_reuniao'
  | 'cadeira_ergonomica'
  | 'sofa_lounge'
  | 'planta_vaso'
  | 'estante_arquivos'
  | 'mesa_podcast';

export interface FurnitureItem3D {
  id: string;
  sectorId: string;
  kind: FurnitureKind;
  label: string;
  position: [number, number, number];
  rotationY: number;
  color: string;
}

export interface AccessPermissions {
  mapa3d: boolean;
  criarDemandas: boolean;
  excluirDemandas: boolean;
  aprovarFinanceiro: boolean;
  acessoDrive: boolean;
  salaComandoNoc: boolean;
  gerenciarRh: boolean;
}

export interface AvatarSkinConfig {
  suitColor: string;
  accentColor: string;
  style: AvatarStyleType;
  animationAction: AvatarAnimationAction;
}

export interface CollaboratorProfile {
  id: string;
  name: string;
  email: string;
  type: CollaboratorType;
  roleTitle: string;
  sectorId: string;
  presence: 'online' | 'ocupado' | 'ausente';
  accessLevel: AccessRoleLevel;
  permissions: AccessPermissions;
  skin: AvatarSkinConfig;
  hiredAt: string;
}

export interface DemandItem {
  id: string;
  title: string;
  client: string;
  sectorId: string;
  status: 'pendente' | 'em_andamento' | 'concluido';
  priority: 'normal' | 'alta' | 'urgente';
  notes: string;
  createdAt: string;
}

export interface SectorConfig {
  id: string;
  wingCode: string;
  name: string;
  shortName: string;
  icon: string;
  agentName: string;
  agentRole: string;
  color: string;
  position: [number, number, number];
  driveFolderUrl: string;
  commands: string[];
}