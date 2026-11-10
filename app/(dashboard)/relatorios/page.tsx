import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/app/_lib/prisma";
import { ReportGenerator } from "./_components/report-generator";
import {
  DiagnosticReportItem,
  InstitutionReportData,
} from "./_utils/report-types";
import { FileChartColumn } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Central de Relatórios ESG",
  description:
    "Exporte documentos em PDF e planilhas CSV com filtros por período, análise de pilares e histórico completo de diagnósticos.",
};

export default async function RelatoriosPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/");
  }

  const [institution, diagnostics] = await Promise.all([
    prisma.institution.findUnique({
      where: { userId },
    }),
    prisma.diagnostic.findMany({
      where: { userId },
      include: {
        pillarScores: true,
        actionPlan: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  const institutionData: InstitutionReportData | null = institution
    ? {
        name: institution.name,
        sector: institution.sector,
        city: institution.city,
        state: institution.state,
        size: institution.size,
      }
    : null;

  const items: DiagnosticReportItem[] = diagnostics.map((d) => ({
    id: d.id,
    createdAt: d.createdAt.toISOString(),
    dateFormatted: new Date(d.createdAt).toLocaleDateString("pt-BR"),
    overallScore: d.overallScore,
    maturityLevel: d.maturityLevel,
    criticalPillar: d.criticalPillar,
    status:
      d.status === "CONCLUIDO"
        ? "Concluído"
        : d.status === "EM_ANDAMENTO"
        ? "Em andamento"
        : d.status === "EM_ANALISE"
        ? "Em análise"
        : "Pendente",
    pillarScores: d.pillarScores.map((ps) => ({
      pillar: ps.pillar,
      score: ps.score,
    })),
    actionPlan: d.actionPlan
      ? {
          content: d.actionPlan.content,
          summary: d.actionPlan.summary,
          createdAt: d.actionPlan.createdAt.toISOString(),
        }
      : null,
  }));

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* HEADER DA PÁGINA */}
      <div className="border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <FileChartColumn className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Central de Relatórios ESG
            </h1>
            <p className="text-sm text-muted-foreground">
              Exporte relatórios executivos em formato PDF ou planilhas CSV com filtros de data e seções customizáveis
            </p>
          </div>
        </div>
      </div>

      {/* GERADOR E PRÉ-VISUALIZAÇÃO */}
      <ReportGenerator institution={institutionData} diagnostics={items} />
    </div>
  );
}
