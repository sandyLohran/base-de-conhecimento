export enum AssetType {
  POWER_BI = 'Power BI',
  POWER_APPS = 'Power Apps',
  POWER_AUTOMATE = 'Power Automate',
  SQL_DATABASE = 'Banco de Dados SQL',
  EXCEL_MACRO = 'Excel/VBA',
  DOCUMENTATION = 'Documentação Geral',
  OTHER = 'Outro'
}

export enum Criticality {
  HIGH = 'Alta',
  MEDIUM = 'Média',
  LOW = 'Baixa'
}

export interface DataSourceDetail {
  id: string;
  name: string; // Nome da base (ex: Base Vendas)
  type: string; // Excel, SharePoint, SQL, Web
  path: string; // Caminho completo ou Connection String
  updateMethod: string; // Automática, Manual, Gateway
  sourceOwner: string; // Quem atualiza/envia (Pessoa ou Sistema)
  observations: string; // Obs complementares
}

export interface KnowledgeItem {
  id: string;
  title: string;
  type: AssetType;
  criticality: Criticality; // Novo: Criticidade
  description: string;
  locationUrl: string; // Link de Acesso
  businessOwner: string; // Principal Stakeholder
  technicalOwner: string;
  
  // Technical Common
  dataSources: string; // Bases (Texto genérico para outros tipos)
  troubleshooting: string; // Cenários de Erro Comuns
  tags: string[];
  createdAt: string;
  updatedAt: string;

  // Power BI Specifics
  pbiWorkspace?: string;
  pbiReportName?: string;
  pbiFilePath?: string; // Caminho onde está armazenado
  pbiFileName?: string; // Nome completo arquivo
  pbiUpdateType?: string; // Incremental, substitui
  pbiGatewayRequired?: string; // Sim/Não
  pbiGatewayName?: string; // Nome do Gateway/Cluster
  pbiExcelColors?: string; // Cor das colunas/automáticas
  pbiDataSources?: DataSourceDetail[]; // Nova lista detalhada

  // Power Apps Specifics
  appType?: string; // Canvas ou Model-Driven
  appMainDatabase?: string; // Base de Dados Principal
  appTableName?: string; // Nome da Tabela/Lista
  appEnvironment?: string; // Localização/Ambiente
  appLinkedFlows?: string; // Fluxos Vinculados
}

export interface MeetingSummary {
  id: string;
  title: string;
  date: string;
  attendees: string;
  content: string; // Resumo do que foi dito
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}