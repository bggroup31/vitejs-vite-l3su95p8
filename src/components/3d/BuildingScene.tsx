export type FloorStatus = 'ok' | 'warn' | 'crit' | 'pend';

export interface AgentPresence {
  id: string;
  name: string;
  role: string;
  statusColor: string;
  position: [number, number, number];
  shirtColor: string;
}

export interface SectorConfig {
  id: number;
  code: string;
  name: string;
  shortName: string;
  subtitle: string;
  agentName: string;
  status: FloorStatus;
  activeDemands: number;
  delayCount: number;
  accentColor: string;
  zoneBounds: {
    x: number;
    z: number;
    w: number;
    d: number;
  };
  agents: AgentPresence[];
  highlights: string[];
}