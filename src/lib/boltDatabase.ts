import { createClient } from '@supabase/supabase-js';
import { DemandItem, CollaboratorProfile } from '../types/building';
import { INITIAL_DEMANDS, INITIAL_COLLABORATORS } from '../data/floorsData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const boltDb =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export interface AgentActionLog {
  id?: string;
  sector_id: string;
  agent_name: string;
  command_text: string;
  action_type: 'CREATE_DEMAND' | 'FORWARD_DEMAND' | 'COMPLETE_DEMAND' | 'REGISTER_MEMBER' | 'REALLOCATE_MEMBER' | 'STATUS_REPORT';
  summary: string;
  created_at?: string;
}

// 1. Carregar estado inicial do Bolt Database (com fallback seguro)
export async function fetchInitialStateFromDb(): Promise<{
  demands: DemandItem[];
  collaborators: CollaboratorProfile[];
}> {
  if (!boltDb) {
    return { demands: INITIAL_DEMANDS, collaborators: INITIAL_COLLABORATORS };
  }

  try {
    const [{ data: dbDemands, error: errD }, { data: dbMembers, error: errM }] =
      await Promise.all([
        boltDb.from('demands').select('*').order('created_at', { ascending: false }),
        boltDb.from('team_members').select('*').order('hired_at', { ascending: true }),
      ]);

    if (errD || errM) {
      console.warn('Bolt DB fallback ativado:', errD?.message || errM?.message);
      return { demands: INITIAL_DEMANDS, collaborators: INITIAL_COLLABORATORS };
    }

    const mappedDemands: DemandItem[] =
      dbDemands && dbDemands.length > 0
        ? dbDemands.map((row: any) => ({
            id: row.id,
            title: row.title,
            client: row.client || 'BG Group Interno',
            sectorId: row.sector_id,
            status: row.status,
            priority: row.priority,
            notes: row.notes || '',
            createdAt: row.created_at_label || 'Agora',
          }))
        : INITIAL_DEMANDS;

    const mappedMembers: CollaboratorProfile[] =
      dbMembers && dbMembers.length > 0
        ? dbMembers.map((row: any) => ({
            id: row.id,
            name: row.name,
            email: row.email || undefined,
            type: row.member_type,
            roleTitle: row.role_title,
            sectorId: row.sector_id,
            presence: row.presence || 'online',
            accessLevel: row.access_level || 'operador',
            permissions: row.permissions || {
              mapa3d: true,
              criarDemandas: true,
              excluirDemandas: false,
              aprovarFinanceiro: false,
              acessoDrive: true,
              salaComandoNoc: false,
              gerenciarRh: false,
            },
            skin: row.skin || {
              suitColor: '#2563eb',
              accentColor: '#38bdf8',
              style: 'executivo',
              animationAction: 'digitando',
            },
            hiredAt: row.hired_at || new Date().toISOString().split('T')[0],
          }))
        : INITIAL_COLLABORATORS;

    return { demands: mappedDemands, collaborators: mappedMembers };
  } catch (err) {
    console.error('Erro ao ler Bolt Database:', err);
    return { demands: INITIAL_DEMANDS, collaborators: INITIAL_COLLABORATORS };
  }
}

// 2. Persistência de Demandas
export async function dbUpsertDemand(demand: DemandItem) {
  if (!boltDb) return;
  await boltDb.from('demands').upsert({
    id: demand.id,
    title: demand.title,
    client: demand.client,
    sector_id: demand.sectorId,
    status: demand.status,
    priority: demand.priority,
    notes: demand.notes,
    created_at_label: demand.createdAt,
    updated_at: new Date().toISOString(),
  });
}

export async function dbDeleteDemand(demandId: string) {
  if (!boltDb) return;
  await boltDb.from('demands').delete().eq('id', demandId);
}

// 3. Persistência de Pessoas Reais e Agentes IA (RH)
export async function dbUpsertMember(member: CollaboratorProfile) {
  if (!boltDb) return;
  await boltDb.from('team_members').upsert({
    id: member.id,
    name: member.name,
    email: member.type === 'pessoa_real' ? member.email || null : null,
    member_type: member.type,
    role_title: member.roleTitle,
    sector_id: member.sectorId,
    presence: member.presence,
    access_level: member.accessLevel,
    permissions: member.permissions,
    skin: member.skin,
    hired_at: member.hiredAt,
  });
}

export async function dbDeleteMember(memberId: string) {
  if (!boltDb) return;
  await boltDb.from('team_members').delete().eq('id', memberId);
}

// 4. Auditoria de Ações Reais dos Agentes no Chat
export async function dbLogAgentAction(log: AgentActionLog) {
  if (!boltDb) return;
  await boltDb.from('agent_action_logs').insert({
    sector_id: log.sector_id,
    agent_name: log.agent_name,
    command_text: log.command_text,
    action_type: log.action_type,
    summary: log.summary,
  });
}