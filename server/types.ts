export type LanguageCode = 'en' | 'am' | 'om' | 'ti' | 'aa';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type SectorRole = 'POLICE' | 'PSYCHOLOGIST' | 'HEALTH_CENTER';

export type RecommendedSector = SectorRole | 'MULTI_SECTOR';

export type CaseStatus =
  | 'RECEIVED'
  | 'UNDER_REVIEW'
  | 'ACTION_TAKEN'
  | 'FOLLOW_UP_SCHEDULED';

export interface SupportAnalysis {
  riskLevel: RiskLevel;
  category: string;
  recommendedSector: RecommendedSector;
  nonPiiNeeds: string[];
  urgentMedicalWindow: boolean;
  crisisDetected: boolean;
  traumaInformedReply: string;
  caseworkerSummaryEn: string;
}

export interface WitnessAnalysis {
  riskLevel: RiskLevel;
  harassmentIndicators: string[];
  sceneContextSummaryEn: string;
  urgentInterventionNeeded: boolean;
  bystanderSafetyReply: string;
  recommendedSector: RecommendedSector;
}

export interface CaseMessage {
  id: string;
  sender: 'SURVIVOR' | 'RESPONDER' | 'SYSTEM';
  senderRole?: SectorRole;
  content: string;
  createdAt: string;
}

export interface ResponderNote {
  id: string;
  role: SectorRole;
  note: string;
  createdAt: string;
}

export interface CaseRecord {
  caseCode: string;
  pinHash: string;
  pinSalt: string;
  type: 'SURVIVOR_REPORT' | 'WITNESS_REPORT';
  language: LanguageCode;
  status: CaseStatus;
  riskLevel: RiskLevel;
  category: string;
  recommendedSector: RecommendedSector;
  nonPiiNeeds: string[];
  urgentMedicalWindow: boolean;
  crisisDetected: boolean;
  caseworkerSummaryEn: string;
  traumaInformedReply: string;
  regionHint?: string;
  redactionCount: number;
  hasMediaAttached: boolean;
  mediaMimeType?: string;
  messages: CaseMessage[];
  responderNotes: ResponderNote[];
  isSampleDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicCaseView {
  caseCode: string;
  type: 'SURVIVOR_REPORT' | 'WITNESS_REPORT';
  language: LanguageCode;
  status: CaseStatus;
  riskLevel: RiskLevel;
  category: string;
  recommendedSector: RecommendedSector;
  nonPiiNeeds: string[];
  urgentMedicalWindow: boolean;
  crisisDetected: boolean;
  traumaInformedReply: string;
  messages: CaseMessage[];
  responderNotes: ResponderNote[];
  createdAt: string;
  updatedAt: string;
}

export interface ResponderCaseView {
  caseCode: string;
  type: 'SURVIVOR_REPORT' | 'WITNESS_REPORT';
  language: LanguageCode;
  status: CaseStatus;
  riskLevel: RiskLevel;
  category: string;
  recommendedSector: RecommendedSector;
  nonPiiNeeds: string[];
  urgentMedicalWindow: boolean;
  crisisDetected: boolean;
  caseworkerSummaryEn: string;
  regionHint?: string;
  hasMediaAttached: boolean;
  mediaMimeType?: string;
  responderNotes: ResponderNote[];
  messagesCount: number;
  isSampleDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}
