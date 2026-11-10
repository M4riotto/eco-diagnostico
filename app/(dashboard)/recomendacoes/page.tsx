import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/app/_lib/prisma";
import { Pillar } from "@prisma/client";
import { EmptyDiagnostics } from "./_components/empty-diagnostics";
import { DiagnosticSelector, DiagnosticOption } from "./_components/diagnostic-selector";
import { NotGeneratedState } from "./_components/not-generated-state";
import { RecommendationsView } from "./_components/recommendations-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Recomendações e Plano Estratégico",
  description:
    "Plano de ação e diretrizes estratégicas personalizadas geradas por Inteligência Artificial especializada em sustentabilidade ESG.",
};

interface RecomendacoesPageProps {
  searchParams: Promise<{ id?: string }>;
}

const pillarLabels: Record<Pillar, string> = {
  [Pillar.ENERGIA]: "Energia",
  [Pillar.AGUA]: "Água",
  [Pillar.RESIDUOS]: "Resíduos",
  [Pillar.MATERIAIS]: "Materiais",
  [Pillar.GESTAO]: "Gestão",
};

const maturityLabels: Record<string, string> = {
  CRITICO: "Crítico",
  EM_DESENVOLVIMENTO: "Em desenvolvimento",
  AVANCADO: "Avançado",
  SUSTENTAVEL: "Sustentável",
};

export default async function RecomendacoesPage({
  searchParams,
}: RecomendacoesPageProps) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/");
  }

  const { id: paramId } = await searchParams;

  const diagnostics = await prisma.diagnostic.findMany({
    where: { userId },
    include: {
      institution: true,
      pillarScores: true,
      actionPlan: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (diagnostics.length === 0) {
    return (
      <div className="flex flex-col gap-6 p-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Recomendações e Plano de Ação</h1>
          <p className="text-sm text-muted-foreground">
            Diretrizes estratégicas personalizadas geradas por Inteligência Artificial
          </p>
        </div>
        <EmptyDiagnostics />
      </div>
    );
  }

  // Identifica o diagnóstico ativo (pelo ID do searchParams ou o mais recente)
  const currentDiagnostic =
    (paramId ? diagnostics.find((d) => d.id === paramId) : null) || diagnostics[0];

  const diagnosticOptions: DiagnosticOption[] = diagnostics.map((d) => ({
    id: d.id,
    date: new Date(d.createdAt).toLocaleDateString("pt-BR"),
    score: Math.round(d.overallScore ?? 0),
    hasPlan: Boolean(d.actionPlan?.content),
    institutionName: d.institution?.name,
  }));

  const score = Math.round(currentDiagnostic.overallScore ?? 0);
  const dateFormatted = new Date(currentDiagnostic.createdAt).toLocaleDateString(
    "pt-BR"
  );
  const institutionName =
    currentDiagnostic.institution?.name || "Minha Instituição";

  const criticalPillar = currentDiagnostic.criticalPillar || Pillar.RESIDUOS;
  const criticalPillarName = pillarLabels[criticalPillar] || "Resíduos";

  const maturityLevelText = currentDiagnostic.maturityLevel
    ? maturityLabels[currentDiagnostic.maturityLevel] || currentDiagnostic.maturityLevel
    : "Em desenvolvimento";

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* HEADER DA PÁGINA COM SELETOR DE DIAGNÓSTICO */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Recomendações e Plano Estratégico
          </h1>
          <p className="text-sm text-muted-foreground">
            Diretrizes e plano de ação gerados por Inteligência Artificial especializada em sustentabilidade ESG
          </p>
        </div>

        {diagnostics.length > 1 && (
          <DiagnosticSelector
            diagnostics={diagnosticOptions}
            currentId={currentDiagnostic.id}
          />
        )}
      </div>

      {/* RENDERIZAÇÃO CONDICIONAL: SE TEM PLANO OU SE PRECISA GERAR */}
      {currentDiagnostic.actionPlan?.content ? (
        <RecommendationsView
          diagnosticId={currentDiagnostic.id}
          institutionName={institutionName}
          diagnosticDate={dateFormatted}
          overallScore={score}
          maturityLevel={maturityLevelText}
          criticalPillarName={criticalPillarName}
          content={currentDiagnostic.actionPlan.content}
          summary={currentDiagnostic.actionPlan.summary}
          createdAt={currentDiagnostic.actionPlan.createdAt}
          aiModel={currentDiagnostic.actionPlan.aiModel}
        />
      ) : (
        <NotGeneratedState
          diagnosticId={currentDiagnostic.id}
          institutionName={institutionName}
          dateFormatted={dateFormatted}
          overallScore={score}
          maturityLevel={maturityLevelText}
          criticalPillarName={criticalPillarName}
        />
      )}
    </div>
  );
}
