import {
  SectorConfig,
  DemandItem,
  CollaboratorProfile,
} from '../types/building';
import { PROCESS_PIPELINE } from '../data/floorsData';
import { AgentActionLog } from './boltDatabase';

export interface AgentExecutionContext {
  sector: SectorConfig;
  allSectors: SectorConfig[];
  demands: DemandItem[];
  collaborators: CollaboratorProfile[];
  onAddDemand: (d: Omit<DemandItem, 'id' | 'createdAt'>) => DemandItem;
  onUpdateDemand: (d: DemandItem) => void;
  onForwardDemand: (id: string) => { demand: DemandItem; nextSector: SectorConfig } | null;
  onAddCollaborator: (c: Omit<CollaboratorProfile, 'id' | 'hiredAt'>) => CollaboratorProfile;
  onUpdateCollaborator: (c: CollaboratorProfile) => void;
}

export interface AgentExecutionResult {
  reply: string;
  actionPerformed: boolean;
  log?: AgentActionLog;
}

function resolveSectorIdFromText(text: string, sectors: SectorConfig[]): string | null {
  const normalized = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const match = sectors.find((s) => {
    const sName = s.shortName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const sId = s.id.toLowerCase();
    return normalized.includes(sName) || normalized.includes(sId);
  });

  return match ? match.id : null;
}

export function executeAgentChatCommand(
  rawMessage: string,
  ctx: AgentExecutionContext
): AgentExecutionResult {
  const msg = rawMessage.trim();
  const lower = msg.toLowerCase();
  const sectorDemands = ctx.demands.filter((d) => d.sectorId === ctx.sector.id);
  const activeDemand =
    sectorDemands.find((d) => d.status !== 'concluido') || sectorDemands[0];

  // 1. CRIAR DEMANDA REAL
  if (
    lower.startsWith('criar demanda') ||
    lower.startsWith('nova demanda') ||
    lower.startsWith('abrir protocolo') ||
    lower.startsWith('lancar orcamento')
  ) {
    const cleanTitle =
      msg.replace(/^(criar demanda|nova demanda|abrir protocolo|lancar orcamento)\s*:?\s*/i, '').trim() ||
      `Solicitação via ${ctx.sector.agentName}`;

    const priority: DemandItem['priority'] = lower.includes('urgente')
      ? 'urgente'
      : lower.includes('alta')
      ? 'alta'
      : 'normal';

    const created = ctx.onAddDemand({
      title: cleanTitle,
      client: 'Solicitação Chat Corporativo',
      sectorId: ctx.sector.id,
      status: 'em_andamento',
      priority,
      notes: `Gerado e persistido via comando direto para ${ctx.sector.agentName}.`,
    });

    return {
      actionPerformed: true,
      reply: `✅ Demanda **${created.id} — "${created.title}"** criada na fila de **${ctx.sector.shortName}** (Prioridade: ${priority.toUpperCase()}) e salva no Bolt Database.`,
      log: {
        sector_id: ctx.sector.id,
        agent_name: ctx.sector.agentName,
        command_text: msg,
        action_type: 'CREATE_DEMAND',
        summary: `Criou demanda ${created.id}: ${created.title}`,
      },
    };
  }

  // 2. ENCAMINHAR DEMANDA NO PIPELINE
  if (
    lower.includes('encaminhar') ||
    lower.includes('enviar para') ||
    lower.includes('avancar fluxo') ||
    lower.includes('avançar fluxo')
  ) {
    if (!activeDemand) {
      return {
        actionPerformed: false,
        reply: `⚠️ Não há demandas ativas na fila de **${ctx.sector.shortName}** para encaminhar agora.`,
      };
    }

    const forwarded = ctx.onForwardDemand(activeDemand.id);
    if (forwarded) {
      return {
        actionPerformed: true,
        reply: `🚀 Demanda **${forwarded.demand.id} ("${forwarded.demand.title}")** encaminhada de **${ctx.sector.shortName}** para **${forwarded.nextSector.shortName}** (${forwarded.nextSector.agentName}). Fluxo 3D e banco de dados atualizados!`,
        log: {
          sector_id: ctx.sector.id,
          agent_name: ctx.sector.agentName,
          command_text: msg,
          action_type: 'FORWARD_DEMAND',
          summary: `Encaminhou ${forwarded.demand.id} para ${forwarded.nextSector.shortName}`,
        },
      };
    }
  }

  // 3. CONCLUIR DEMANDA ATIVA
  if (
    lower.includes('concluir demanda') ||
    lower.includes('finalizar demanda') ||
    lower.includes('aprovar demanda')
  ) {
    if (!activeDemand) {
      return {
        actionPerformed: false,
        reply: `⚠️ Nenhuma demanda em aberto encontrada em **${ctx.sector.shortName}**.`,
      };
    }

    const updated: DemandItem = { ...activeDemand, status: 'concluido' };
    ctx.onUpdateDemand(updated);

    return {
      actionPerformed: true,
      reply: `🏁 Demanda **${updated.id} ("${updated.title}")** marcada como **Concluída** por ${ctx.sector.agentName} e persistida no Bolt Database.`,
      log: {
        sector_id: ctx.sector.id,
        agent_name: ctx.sector.agentName,
        command_text: msg,
        action_type: 'COMPLETE_DEMAND',
        summary: `Concluiu demanda ${updated.id}`,
      },
    };
  }

  // 4. CADASTRAR PESSOA REAL (COM E-MAIL) OU AGENTE IA (RH / HARYANA GOMES)
  if (
    lower.startsWith('cadastrar pessoa') ||
    lower.startsWith('adicionar pessoa') ||
    lower.startsWith('criar agente') ||
    lower.startsWith('novo agente')
  ) {
    const isHuman = lower.includes('pessoa');
    const emailMatch = msg.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);

    if (isHuman && !emailMatch) {
      return {
        actionPerformed: false,
        reply: `📧 Para cadastrar uma **Pessoa Real**, informe um e-mail corporativo válido. Exemplo:\n\`Cadastrar pessoa: Camila Rocha email camila@bggroup.com.br no financeiro\``,
      };
    }

    const targetSectorId = resolveSectorIdFromText(msg, ctx.allSectors) || ctx.sector.id;
    const targetSector = ctx.allSectors.find((s) => s.id === targetSectorId)!;

    let cleanName = msg
      .replace(/^(cadastrar pessoa|adicionar pessoa|criar agente|novo agente)\s*:?\s*/i, '')
      .replace(emailMatch ? emailMatch[0] : '', '')
      .replace(/\b(email|e-mail|no setor|no|na|para)\b.*$/i, '')
      .trim();

    if (!cleanName) {
      cleanName = isHuman ? 'Novo Colaborador' : 'Agente Especialista IA';
    }

    const createdMember = ctx.onAddCollaborator({
      name: cleanName,
      email: isHuman && emailMatch ? emailMatch[0] : '',
      type: isHuman ? 'pessoa_real' : 'agente_ia',
      roleTitle: isHuman ? `Analista • ${targetSector.shortName}` : `Especialista IA • ${targetSector.shortName}`,
      sectorId: targetSectorId,
      presence: 'online',
      accessLevel: 'operador',
      permissions: {
        mapa3d: true,
        criarDemandas: true,
        excluirDemandas: false,
        aprovarFinanceiro: false,
        acessoDrive: true,
        salaComandoNoc: false,
        gerenciarRh: false,
      },
      skin: {
        suitColor: isHuman ? '#2563eb' : '#0891b2',
        accentColor: '#38bdf8',
        style: isHuman ? 'executivo' : 'cyber_operador',
        animationAction: 'digitando',
      },
    });

    return {
      actionPerformed: true,
      reply: `👤 **${createdMember.name}** (${
        isHuman ? `Pessoa Real • ${createdMember.email}` : 'Agente Virtual IA'
      }) cadastrado(a) por **${ctx.sector.agentName}** e alocado(a) em **${
        targetSector.shortName
      }**. Já visível no mapa 3D e salvo no Bolt Database!`,
      log: {
        sector_id: ctx.sector.id,
        agent_name: ctx.sector.agentName,
        command_text: msg,
        action_type: 'REGISTER_MEMBER',
        summary: `Cadastrou ${createdMember.name} (${createdMember.type}) em ${targetSector.shortName}`,
      },
    };
  }

  // 5. REALOCAR COLABORADOR / AGENTE ENTRE SETORES
  if (lower.startsWith('alocar ') || lower.startsWith('transferir ') || lower.startsWith('mover ')) {
    const targetSectorId = resolveSectorIdFromText(msg, ctx.allSectors);
    const member = ctx.collaborators.find((c) =>
      lower.includes(c.name.toLowerCase())
    );

    if (member && targetSectorId) {
      const targetSector = ctx.allSectors.find((s) => s.id === targetSectorId)!;
      ctx.onUpdateCollaborator({ ...member, sectorId: targetSectorId });

      return {
        actionPerformed: true,
        reply: `🔄 **${member.name}** foi realocado(a) para **${targetSector.shortName}** com sucesso. Avatar 3D reposicionado e registro atualizado no Bolt Database.`,
        log: {
          sector_id: ctx.sector.id,
          agent_name: ctx.sector.agentName,
          command_text: msg,
          action_type: 'REALLOCATE_MEMBER',
          summary: `Realocou ${member.name} para ${targetSector.shortName}`,
        },
      };
    }
  }

  // 6. RELATÓRIO DE STATUS AO VIVO DO SETOR / SEDE
  if (
    lower.includes('status') ||
    lower.includes('resumo') ||
    lower.includes('relatorio') ||
    lower.includes('relatório') ||
    lower.includes('equipe')
  ) {
    const sectorTeam = ctx.collaborators.filter((c) => c.sectorId === ctx.sector.id);
    const inProgress = sectorDemands.filter((d) => d.status === 'em_andamento').length;
    const pending = sectorDemands.filter((d) => d.status === 'pendente').length;
    const done = sectorDemands.filter((d) => d.status === 'concluido').length;
    const nextId =
      PROCESS_PIPELINE[(PROCESS_PIPELINE.indexOf(ctx.sector.id) + 1) % PROCESS_PIPELINE.length];
    const nextSec = ctx.allSectors.find((s) => s.id === nextId);

    return {
      actionPerformed: true,
      reply:
        `📊 **Status Live — ${ctx.sector.name}**\n` +
        `• **Responsável:** ${ctx.sector.agentName}\n` +
        `• **Equipe alocada (${sectorTeam.length}):** ${sectorTeam.map((m) => m.name).join(', ') || 'Nenhum'}\n` +
        `• **Demandas:** ${inProgress} em andamento | ${pending} pendentes | ${done} concluídas\n` +
        `• **Próximo setor no pipeline:** ${nextSec?.shortName || 'Entrega Final'}\n\n` +
        `💡 *Comandos rápidos: "Criar demanda: [título]", "Encaminhar demanda", "Concluir demanda" ou "Cadastrar pessoa: [Nome] email [x@y.com]".*`,
      log: {
        sector_id: ctx.sector.id,
        agent_name: ctx.sector.agentName,
        command_text: msg,
        action_type: 'STATUS_REPORT',
        summary: `Consultou status live de ${ctx.sector.shortName}`,
      },
    };
  }

  // RESPOSTA CONTEXTUAL GUIADA DO AGENTE
  return {
    actionPerformed: false,
    reply:
      `Olá! Sou **${ctx.sector.agentName}** (${ctx.sector.agentRole}). Posso executar ações reais agora mesmo e salvar no banco:\n` +
      `• **Criar demanda:** \`Criar demanda: Relatório mensal\`\n` +
      `• **Mover no fluxo:** \`Encaminhar demanda\` ou \`Concluir demanda\`\n` +
      `• **RH & Equipe:** \`Cadastrar pessoa: João email joao@bggroup.com.br\` ou \`Criar agente: Bot Fiscal\`\n` +
      `• **Diagnóstico:** \`Status do setor\``,
  };
}