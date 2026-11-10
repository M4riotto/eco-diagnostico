import {
  DiagnosticReportItem,
  InstitutionReportData,
  ReportSections,
} from "./report-types";

const pillarLabels: Record<string, string> = {
  ENERGIA: "Energia",
  AGUA: "Água",
  RESIDUOS: "Resíduos",
  MATERIAIS: "Materiais",
  GESTAO: "Gestão",
};

function escapeCsv(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '""';
  const str = String(value).replace(/"/g, '""');
  return `"${str}"`;
}

export function generateCsvReport({
  institution,
  diagnostics,
  sections,
  startDate,
  endDate,
}: {
  institution?: InstitutionReportData | null;
  diagnostics: DiagnosticReportItem[];
  sections: ReportSections;
  startDate: string;
  endDate: string;
}) {
  const rows: string[] = [];

  // ==========================================
  // CABEÇALHO DO DOCUMENTO
  // ==========================================
  rows.push("ECO DIAGNÓSTICO - RELATÓRIO DE SUSTENTABILIDADE ESG");
  rows.push("");
  rows.push(`Instituição;${escapeCsv(institution?.name || "Minha Instituição")}`);
  rows.push(`Setor;${escapeCsv(institution?.sector || "Geral")}`);
  rows.push(`Porte;${escapeCsv(institution?.size || "Pequeno/Médio")}`);
  rows.push(`Localização;${escapeCsv(`${institution?.city || ""}/${institution?.state || ""}`)}`);
  rows.push(`Período do Relatório;${escapeCsv(`${startDate} a ${endDate}`)}`);
  rows.push(`Data de Emissão;${escapeCsv(new Date().toLocaleString("pt-BR"))}`);
  rows.push(`Total de Diagnósticos no Período;${escapeCsv(diagnostics.length)}`);
  rows.push("");

  if (diagnostics.length === 0) {
    rows.push("Nenhum diagnóstico encontrado para o intervalo de datas selecionado.");
    downloadFile(rows.join("\r\n"), `eco_diagnostico_relatorio_${startDate}_${endDate}.csv`);
    return;
  }

  // Cálculos para o período
  const scores = diagnostics
    .map((d) => d.overallScore)
    .filter((s): s is number => s !== null && s !== undefined);

  const averageScore = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0;

  const firstDiag = diagnostics[diagnostics.length - 1]; // mais antigo no período
  const lastDiag = diagnostics[0]; // mais recente no período

  // ==========================================
  // 1. SEÇÃO: RESUMO GERAL
  // ==========================================
  if (sections.resumoGeral) {
    rows.push("=== RESUMO GERAL DO PERÍODO ===");
    rows.push("Indicador;Valor");
    rows.push(`Índice Médio no Período;${averageScore}/100`);
    rows.push(
      `Diagnóstico Inicial no Período;${Math.round(firstDiag?.overallScore ?? 0)}/100 (${firstDiag?.dateFormatted || ""})`
    );
    rows.push(
      `Diagnóstico Recente no Período;${Math.round(lastDiag?.overallScore ?? 0)}/100 (${lastDiag?.dateFormatted || ""})`
    );

    const delta =
      firstDiag?.overallScore !== null && lastDiag?.overallScore !== null
        ? Math.round(lastDiag.overallScore - firstDiag.overallScore)
        : null;
    rows.push(`Evolução Absoluta;${delta !== null ? `${delta > 0 ? "+" : ""}${delta} pontos` : "N/A"}`);
    rows.push(`Maturidade ESG Atual;${escapeCsv(lastDiag?.maturityLevel || "Em desenvolvimento")}`);
    rows.push(
      `Principal Pilar Crítico;${escapeCsv(
        lastDiag?.criticalPillar ? pillarLabels[lastDiag.criticalPillar] || lastDiag.criticalPillar : "N/A"
      )}`
    );
    rows.push("");
  }

  // ==========================================
  // 2. SEÇÃO: DESEMPENHO POR ÁREA / PILAR
  // ==========================================
  if (sections.graficoPorArea) {
    rows.push("=== DESEMPENHO MÉDIO POR ÁREA / PILAR (0 A 100) ===");
    rows.push("Pilar;Nota Média;Nível");

    const pillars = ["ENERGIA", "AGUA", "RESIDUOS", "MATERIAIS", "GESTAO"];

    pillars.forEach((p) => {
      const pScores = diagnostics
        .flatMap((d) => d.pillarScores)
        .filter((ps) => ps.pillar === p)
        .map((ps) => ps.score);

      const pAvg = pScores.length
        ? Math.round(pScores.reduce((a, b) => a + b, 0) / pScores.length)
        : 0;

      let nivel = "Crítico";
      if (pAvg >= 90) nivel = "Sustentável";
      else if (pAvg >= 70) nivel = "Avançado";
      else if (pAvg >= 40) nivel = "Em Desenvolvimento";

      rows.push(`${escapeCsv(pillarLabels[p] || p)};${pAvg};${escapeCsv(nivel)}`);
    });
    rows.push("");
  }

  // ==========================================
  // 3. SEÇÃO: EVOLUÇÃO DOS DIAGNÓSTICOS (HISTÓRICO)
  // ==========================================
  if (sections.evolucaoDiagnosticos) {
    rows.push("=== EVOLUÇÃO DOS DIAGNÓSTICOS NO PERÍODO ===");
    rows.push(
      "Data;ID;Índice Geral;Maturidade;Pilar Crítico;Status;Energia;Água;Resíduos;Materiais;Gestão"
    );

    diagnostics.forEach((d) => {
      const pScoreMap = Object.fromEntries(
        d.pillarScores.map((ps) => [ps.pillar, Math.round(ps.score)])
      );

      rows.push(
        [
          escapeCsv(d.dateFormatted),
          escapeCsv(d.id),
          escapeCsv(`${Math.round(d.overallScore ?? 0)}/100`),
          escapeCsv(d.maturityLevel || "N/A"),
          escapeCsv(d.criticalPillar ? pillarLabels[d.criticalPillar] || d.criticalPillar : "N/A"),
          escapeCsv(d.status),
          escapeCsv(pScoreMap["ENERGIA"] ?? "N/A"),
          escapeCsv(pScoreMap["AGUA"] ?? "N/A"),
          escapeCsv(pScoreMap["RESIDUOS"] ?? "N/A"),
          escapeCsv(pScoreMap["MATERIAIS"] ?? "N/A"),
          escapeCsv(pScoreMap["GESTAO"] ?? "N/A"),
        ].join(";")
      );
    });
    rows.push("");
  }

  // ==========================================
  // 4. SEÇÃO: RECOMENDAÇÕES DA IA
  // ==========================================
  if (sections.recomendacoes) {
    rows.push("=== RECOMENDAÇÕES E PLANOS DE AÇÃO (IA) ===");
    rows.push("Data do Diagnóstico;Índice;Síntese do Consultor;Conteúdo Completo do Plano de Ação");

    let countPlans = 0;
    diagnostics.forEach((d) => {
      if (d.actionPlan?.content) {
        countPlans++;
        rows.push(
          [
            escapeCsv(d.dateFormatted),
            escapeCsv(`${Math.round(d.overallScore ?? 0)}/100`),
            escapeCsv(d.actionPlan.summary || "Sem síntese"),
            escapeCsv(d.actionPlan.content),
          ].join(";")
        );
      }
    });

    if (countPlans === 0) {
      rows.push("Nenhum plano de ação com IA foi gerado para os diagnósticos deste período.");
    }
    rows.push("");
  }

  // Dispara o download no navegador com BOM UTF-8
  const csvContent = "\uFEFF" + rows.join("\r\n");
  downloadFile(csvContent, `eco_diagnostico_relatorio_${startDate}_${endDate}.csv`);
}

function downloadFile(content: string, fileName: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
