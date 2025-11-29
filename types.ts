
export interface AnalysisResult {
  riskLevel: 'High' | 'Moderate' | 'Low' | 'Clear';
  confidence: number;
  affectedAreaPercentage: number;
  nodulesDetected: boolean;
  detectedPixels: number;
  description: string;
  recommendation: string;
  heatmapPoints: HeatmapPoint[];
}

export interface HeatmapPoint {
  x: number; // Normalized 0-1
  y: number; // Normalized 0-1
  intensity: number; // 0-1
}

export interface MetricData {
  subject: string;
  A: number;
  fullMark: number;
}

export enum ModelType {
  DEEP_LEARNING = 'DEEP_LEARNING',
  SMART_CV = 'SMART_CV'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'doctor' | 'admin';
}

export interface PatientRecord {
  id: string;
  patientName: string;
  doctorName: string;
  date: string;
  riskLevel: string;
  confidence: number;
  description: string;
  imageData: string; // Base64 thumbnail
}
