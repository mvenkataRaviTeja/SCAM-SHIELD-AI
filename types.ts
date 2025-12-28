
export enum RiskLevel {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export type AuthenticityStatus = 'Fake' | 'Original' | 'Suspicious';

export interface DetectedEntity {
  value: string;
  type: 'URL' | 'Phone';
  risk: RiskLevel;
  analysis: string;
}

export interface AnalysisResult {
  riskLevel: RiskLevel;
  authenticity: AuthenticityStatus;
  scamProbability: number; // 0-100
  scamType: string;
  redFlags: string[];
  analysis: string;
  recommendations: string[];
  detectedUrls?: DetectedEntity[];
  detectedPhoneNumbers?: DetectedEntity[];
  originalText?: string;
  timestamp: number;
}

export interface HistoryItem extends AnalysisResult {
  id: string;
}
