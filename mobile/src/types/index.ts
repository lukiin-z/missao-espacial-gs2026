// ==========================================================
//  Tipos compartilhados — Missão Espacial Mobile
//  Global Solution 2026.1 — FIAP 3ECR
// ==========================================================

export type SensorStatus = 'ATIVO' | 'INATIVO' | 'FALHA' | 'STANDBY';

export interface Sensor {
  id?: number;
  nome: string;
  tipo: string;
  status: SensorStatus;
  valorAtual?: number;
  unidade?: string;
  localizacao?: string;
  criadoEm?: string;
  atualizadoEm?: string;
}

// --------------------------------------------------------

export type StatusOperacional = 'OPERACIONAL' | 'DEGRADADO' | 'CRITICO' | 'OFFLINE';
export type CategoriaSistema =
  | 'PROPULSAO'
  | 'SUPORTE_VIDA'
  | 'COMUNICACAO'
  | 'NAVEGACAO'
  | 'ENERGIA'
  | 'ESTRUTURAL';

export interface SistemaMonitorado {
  id?: number;
  nome: string;
  categoria: CategoriaSistema | string;
  statusOperacional: StatusOperacional;
  saudePercentual: number;
  descricao?: string;
  ultimoEvento?: string;
  criadoEm?: string;
  ultimaAtualizacao?: string;
}

// --------------------------------------------------------

export type NivelAlerta = 'INFO' | 'AVISO' | 'CRITICO' | 'EMERGENCIA';
export type SituacaoAlerta = 'ABERTO' | 'EM_TRATAMENTO' | 'RESOLVIDO' | 'IGNORADO';

export interface AlertaCritico {
  id?: number;
  nivel: NivelAlerta;
  titulo: string;
  descricao: string;
  origem?: string;
  situacao: SituacaoAlerta;
  codigoReferencia?: string;
  geradoEm?: string;
  resolvidoEm?: string;
  resolvidoPor?: string;
}

// --------------------------------------------------------
// Parâmetros de navegação
// --------------------------------------------------------

export type RootTabParamList = {
  Home: undefined;
  Sensores: undefined;
  Sistemas: undefined;
  Alertas: undefined;
};
