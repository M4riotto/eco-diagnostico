import { Pillar, MaturityLevel, DiagnosticStatus } from "@prisma/client";

export interface PillarScoreData {
  pillar: Pillar;
  score: number;
}

export interface DiagnosticReportItem {
  id: string;
  createdAt: string; // ISO string
  dateFormatted: string;
  overallScore: number | null;
  maturityLevel: MaturityLevel | string | null;
  criticalPillar: Pillar | string | null;
  status: DiagnosticStatus | string;
  pillarScores: PillarScoreData[];
  actionPlan?: {
    content: string;
    summary?: string | null;
    createdAt?: string;
  } | null;
}

export interface InstitutionReportData {
  name: string;
  sector: string;
  city: string;
  state?: string | null;
  size: string;
}

export interface ReportSections {
  resumoGeral: boolean;
  graficoPorArea: boolean;
  recomendacoes: boolean;
  evolucaoDiagnosticos: boolean;
}

export interface ReportFilterOptions {
  datePreset: "all" | "30d" | "90d" | "year" | "custom";
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  sections: ReportSections;
  format: "pdf" | "csv";
}
