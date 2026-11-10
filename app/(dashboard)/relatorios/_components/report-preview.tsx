"use client";

import {
  DiagnosticReportItem,
  InstitutionReportData,
  ReportSections,
} from "../_utils/report-types";
import { Badge } from "@/app/_components/ui/badge";
import {
  AlertTriangle,
  FileText,
  BarChart3,
  TrendingUp,
  Sparkles,
} from "lucide-react";

interface ReportPreviewProps {
  institution?: InstitutionReportData | null;
  diagnostics: DiagnosticReportItem[];
  sections: ReportSections;
  startDate: string;
  endDate: string;
}

const pillarLabels: Record<string, string> = {
  ENERGIA: "Energia",
  AGUA: "Água",
  RESIDUOS: "Resíduos",
  MATERIAIS: "Materiais",
  GESTAO: "Gestão",
};

const pillarColors: Record<string, string> = {
  ENERGIA: "bg-emerald-600",
  AGUA: "bg-blue-600",
  RESIDUOS: "bg-amber-600",
  MATERIAIS: "bg-purple-600",
  GESTAO: "bg-teal-600",
};

export function ReportPreview({
  institution,
  diagnostics,
  sections,
  startDate,
  endDate,
}: ReportPreviewProps) {
  const scores = diagnostics
    .map((d) => d.overallScore)
    .filter((s): s is number => s !== null && s !== undefined);

  const averageScore = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0;

  const firstDiag = diagnostics[diagnostics.length - 1]; // mais antigo
  const lastDiag = diagnostics[0]; // mais recente

  const delta =
    firstDiag?.overallScore !== null &&
    firstDiag?.overallScore !== undefined &&
    lastDiag?.overallScore !== null &&
    lastDiag?.overallScore !== undefined
      ? Math.round(lastDiag.overallScore - firstDiag.overallScore)
      : null;

  const criticalPillarDisplay = lastDiag?.criticalPillar
    ? pillarLabels[lastDiag.criticalPillar] || lastDiag.criticalPillar
    : "Não identificado";

  // Média dos pilares no período
  const pillars = ["ENERGIA", "AGUA", "RESIDUOS", "MATERIAIS", "GESTAO"];
  const pillarAverages = pillars.map((p) => {
    const pScores = diagnostics
      .flatMap((d) => d.pillarScores)
      .filter((ps) => ps.pillar === p)
      .map((ps) => ps.score);

    const avg = pScores.length
      ? Math.round(pScores.reduce((a, b) => a + b, 0) / pScores.length)
      : 0;

    return {
      pillar: p,
      name: pillarLabels[p] || p,
      score: avg,
      color: pillarColors[p] || "bg-emerald-600",
    };
  });

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
      {/* CABEÇALHO DO DOCUMENTO NO PREVIEW */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-black text-emerald-600">Eco</span>
            <span className="text-xl font-black text-emerald-900">Diagnóstico</span>
            <Badge variant="outline" className="ml-2 border-emerald-300 text-emerald-700 bg-emerald-50 text-xs">
              Pré-visualização do Relatório
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Documento consolidado de sustentabilidade e conformidade ESG
          </p>
        </div>

        <div className="text-left sm:text-right text-xs text-slate-500">
          <p>
            <span className="font-semibold text-slate-700">Período:</span> {startDate} a {endDate}
          </p>
          <p>
            <span className="font-semibold text-slate-700">Diagnósticos no filtro:</span> {diagnostics.length}
          </p>
        </div>
      </div>

      {/* DADOS DA INSTITUIÇÃO */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-xl bg-slate-50 p-4 text-xs">
        <div>
          <span className="text-slate-400 block font-medium">Instituição:</span>
          <span className="font-bold text-slate-800 text-sm">{institution?.name || "Minha Instituição"}</span>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Setor / Atuação:</span>
          <span className="font-semibold text-slate-700">{institution?.sector || "Geral"}</span>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Porte:</span>
          <span className="font-semibold text-slate-700">{institution?.size || "Pequeno/Médio"}</span>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Localização:</span>
          <span className="font-semibold text-slate-700">
            {institution?.city ? `${institution.city}/${institution.state || ""}` : "Brasil"}
          </span>
        </div>
      </div>

      {diagnostics.length === 0 ? (
        <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/50 p-8 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-amber-500" />
          <h4 className="mt-2 text-sm font-bold text-amber-900">Nenhum diagnóstico no período selecionado</h4>
          <p className="mt-1 text-xs text-amber-700">
            Ajuste as datas de início e término nos filtros ao lado para visualizar os dados.
          </p>
        </div>
      ) : (
        <>
          {/* ======================================================== */}
          {/* 1. SEÇÃO: RESUMO GERAL */}
          {/* ======================================================== */}
          {sections.resumoGeral && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <FileText className="h-4 w-4 text-emerald-600" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                  1. Resumo Geral do Período
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                  <span className="text-xs text-emerald-800 font-medium block">Índice Médio</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-emerald-950">{averageScore}</span>
                    <span className="text-xs text-emerald-700">/ 100</span>
                  </div>
                  <span className="text-xs text-emerald-700 mt-1 block">Média no intervalo</span>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                  <span className="text-xs text-blue-800 font-medium block">Evolução no Período</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-blue-950">
                      {delta !== null ? `${delta >= 0 ? "+" : ""}${delta}` : "0"}
                    </span>
                    <span className="text-xs text-blue-700">pontos</span>
                  </div>
                  <span className="text-xs text-blue-700 mt-1 block">
                    {firstDiag?.dateFormatted} → {lastDiag?.dateFormatted}
                  </span>
                </div>

                <div className="rounded-xl border border-purple-200 bg-purple-50/60 p-4">
                  <span className="text-xs text-purple-800 font-medium block">Maturidade Atual</span>
                  <div className="mt-2">
                    <span className="text-base font-bold text-purple-950">
                      {lastDiag?.maturityLevel || "Em desenvolvimento"}
                    </span>
                  </div>
                  <span className="text-xs text-purple-700 mt-1 block">Último diagnóstico</span>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                  <span className="text-xs text-amber-800 font-medium block">Pilar Crítico</span>
                  <div className="mt-2">
                    <span className="text-base font-bold text-amber-950">{criticalPillarDisplay}</span>
                  </div>
                  <span className="text-xs text-amber-700 mt-1 block">Ponto prioritário</span>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* 2. SEÇÃO: GRÁFICO / ÍNDICE POR ÁREA */}
          {/* ======================================================== */}
          {sections.graficoPorArea && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <BarChart3 className="h-4 w-4 text-blue-600" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                  2. Desempenho Médio por Área / Pilar
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3 rounded-xl border border-slate-200 p-4 bg-slate-50/50">
                  {pillarAverages.map((item) => (
                    <div key={item.pillar} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                        <span>{item.name}</span>
                        <span className="tabular-nums font-bold text-slate-900">{item.score} / 100</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full ${item.color} transition-all duration-300`}
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200 p-4 flex flex-col justify-center text-xs text-slate-600 space-y-2.5">
                  <h4 className="font-bold text-slate-800 text-sm mb-1">Interpretação por Faixa de Pontuação:</h4>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 shrink-0" />
                    <span><strong>90 a 100:</strong> Sustentável (excelência operacional)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-600 shrink-0" />
                    <span><strong>70 a 89:</strong> Avançado (boas práticas consolidadas)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-600 shrink-0" />
                    <span><strong>40 a 69:</strong> Em Desenvolvimento (processos iniciais)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-600 shrink-0" />
                    <span><strong>0 a 39:</strong> Crítico (alta vulnerabilidade operacional)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* 3. SEÇÃO: EVOLUÇÃO DOS DIAGNÓSTICOS (HISTÓRICO) */}
          {/* ======================================================== */}
          {sections.evolucaoDiagnosticos && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <TrendingUp className="h-4 w-4 text-purple-600" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                  3. Evolução dos Diagnósticos ({diagnostics.length} no período)
                </h3>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 uppercase font-semibold">
                    <tr>
                      <th className="px-3.5 py-2.5">Data</th>
                      <th className="px-3.5 py-2.5">Índice Geral</th>
                      <th className="px-3.5 py-2.5">Maturidade</th>
                      <th className="px-3.5 py-2.5">Pilar Crítico</th>
                      <th className="px-3.5 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {diagnostics.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50 transition">
                        <td className="px-3.5 py-2.5 font-medium text-slate-900">{d.dateFormatted}</td>
                        <td className="px-3.5 py-2.5">
                          <span className="font-bold text-slate-900">{Math.round(d.overallScore ?? 0)}</span>
                          <span className="text-slate-400">/100</span>
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-700">{d.maturityLevel || "N/A"}</td>
                        <td className="px-3.5 py-2.5 text-slate-700">
                          {d.criticalPillar ? pillarLabels[d.criticalPillar] || d.criticalPillar : "N/A"}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-2xs font-semibold text-emerald-800">
                            {d.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* 4. SEÇÃO: RECOMENDAÇÕES DA IA */}
          {/* ======================================================== */}
          {sections.recomendacoes && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                  4. Recomendações e Planos Estratégicos da IA
                </h3>
              </div>

              {diagnostics.filter((d) => Boolean(d.actionPlan?.content)).length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                  Nenhum plano de ação com IA foi gerado para os diagnósticos deste período. Você pode gerá-los a qualquer momento acessando a página de Recomendações.
                </div>
              ) : (
                <div className="space-y-3">
                  {diagnostics
                    .filter((d) => Boolean(d.actionPlan?.content))
                    .map((d) => (
                      <div
                        key={d.id}
                        className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4 text-xs"
                      >
                        <div className="flex items-center justify-between font-semibold text-emerald-900 border-b border-emerald-100 pb-2 mb-2">
                          <span>Diagnóstico de {d.dateFormatted} (Score: {Math.round(d.overallScore ?? 0)}/100)</span>
                          <span className="text-2xs text-emerald-700 font-normal">Plano de Ação Salvo</span>
                        </div>
                        {d.actionPlan?.summary && (
                          <p className="text-slate-700 font-medium mb-2">
                            <span className="text-emerald-800 font-bold">Síntese:</span> {d.actionPlan.summary}
                          </p>
                        )}
                        <p className="text-slate-600 line-clamp-3 leading-relaxed">
                          {d.actionPlan?.content.replace(/[#*`]/g, " ")}
                        </p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
