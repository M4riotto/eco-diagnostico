import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  DiagnosticReportItem,
  InstitutionReportData,
  ReportSections,
} from "./report-types";

interface AutoTableDoc extends jsPDF {
  lastAutoTable?: { finalY: number };
}

const pillarLabels: Record<string, string> = {
  ENERGIA: "Energia",
  AGUA: "Água",
  RESIDUOS: "Resíduos",
  MATERIAIS: "Materiais",
  GESTAO: "Gestão",
};

export function generatePdfReport({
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
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  }) as AutoTableDoc;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  let currentY = 16;

  // Cor principal: verde eco (#1b6c23)
  const primaryColor = [27, 108, 35] as [number, number, number];
  const darkTextColor = [30, 41, 59] as [number, number, number];
  const mutedTextColor = [100, 116, 139] as [number, number, number];

  // ==========================================
  // CABEÇALHO BRANDING
  // ==========================================
  doc.setFillColor(...primaryColor);
  doc.rect(margin, currentY, pageWidth - margin * 2, 22, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text("ECO DIAGNÓSTICO", margin + 6, currentY + 9);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(230, 245, 230);
  doc.text(
    "Relatório de Sustentabilidade ESG & Plano Estratégico",
    margin + 6,
    currentY + 16
  );

  currentY += 28;

  // ==========================================
  // METADADOS DA INSTITUIÇÃO & PERÍODO
  // ==========================================
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...darkTextColor);
  doc.text("DADOS DO RELATÓRIO", margin, currentY);

  currentY += 4;

  const infoData = [
    [
      "Instituição:",
      institution?.name || "Minha Instituição",
      "Período Analisado:",
      `${startDate} a ${endDate}`,
    ],
    [
      "Setor / Ramo:",
      institution?.sector || "Geral",
      "Emissão:",
      new Date().toLocaleDateString("pt-BR") + " às " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    ],
    [
      "Porte:",
      institution?.size || "Pequeno/Médio",
      "Diagnósticos no Período:",
      String(diagnostics.length),
    ],
  ];

  autoTable(doc, {
    startY: currentY,
    body: infoData,
    theme: "plain",
    styles: {
      fontSize: 8,
      cellPadding: 1.5,
      textColor: darkTextColor,
    },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 26, textColor: mutedTextColor },
      1: { cellWidth: 64 },
      2: { fontStyle: "bold", cellWidth: 38, textColor: mutedTextColor },
      3: { cellWidth: 50 },
    },
    margin: { left: margin, right: margin },
  });

  currentY = (doc.lastAutoTable?.finalY ?? currentY) + 8;

  if (diagnostics.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.setTextColor(...mutedTextColor);
    doc.text(
      "Nenhum diagnóstico foi encontrado para o intervalo de datas selecionado.",
      margin,
      currentY
    );
    addFooter(doc, pageWidth, pageHeight);
    doc.save(`eco_diagnostico_${startDate}_${endDate}.pdf`);
    return;
  }

  const scores = diagnostics
    .map((d) => d.overallScore)
    .filter((s): s is number => s !== null && s !== undefined);

  const averageScore = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0;

  const firstDiag = diagnostics[diagnostics.length - 1];
  const lastDiag = diagnostics[0];

  // ==========================================
  // 1. SEÇÃO: RESUMO GERAL
  // ==========================================
  if (sections.resumoGeral) {
    checkNewPage(doc, 40, pageHeight);
    currentY = getNextY(doc, currentY);

    renderSectionTitle(doc, "1. RESUMO GERAL DO PERÍODO", margin, currentY, primaryColor);
    currentY += 6;

    const delta =
      firstDiag?.overallScore !== null && lastDiag?.overallScore !== null
        ? Math.round(lastDiag.overallScore - firstDiag.overallScore)
        : null;

    const deltaText =
      delta !== null
        ? `${delta >= 0 ? "+" : ""}${delta} pontos`
        : "N/A";

    const criticalPillarDisplay = lastDiag?.criticalPillar
      ? pillarLabels[lastDiag.criticalPillar] || lastDiag.criticalPillar
      : "N/A";

    autoTable(doc, {
      startY: currentY,
      head: [["Métrica", "Resultado / Valor", "Status / Detalhe"]],
      body: [
        ["Índice Médio no Período", `${averageScore} / 100`, "Consolidação de todos os diagnósticos do período"],
        ["Diagnóstico Inicial", `${Math.round(firstDiag?.overallScore ?? 0)} / 100`, `Realizado em ${firstDiag?.dateFormatted}`],
        ["Diagnóstico Recente", `${Math.round(lastDiag?.overallScore ?? 0)} / 100`, `Realizado em ${lastDiag?.dateFormatted}`],
        ["Evolução no Período", deltaText, delta && delta >= 0 ? "Trajetória Positiva" : "Necessita atenção"],
        ["Nível de Maturidade ESG", String(lastDiag?.maturityLevel || "Em desenvolvimento"), "Classificação atual"],
        ["Principal Pilar Crítico", criticalPillarDisplay, "Ponto prioritário de intervenção"],
      ],
      theme: "striped",
      headStyles: {
        fillColor: primaryColor,
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8,
      },
      styles: {
        fontSize: 8,
        cellPadding: 2.5,
        textColor: darkTextColor,
      },
      margin: { left: margin, right: margin },
    });

    currentY = (doc.lastAutoTable?.finalY ?? currentY) + 8;
  }

  // ==========================================
  // 2. SEÇÃO: DESEMPENHO POR ÁREA / PILAR
  // ==========================================
  if (sections.graficoPorArea) {
    checkNewPage(doc, 50, pageHeight);
    currentY = getNextY(doc, currentY);

    renderSectionTitle(doc, "2. ÍNDICE POR ÁREA / PILAR (0 A 100)", margin, currentY, primaryColor);
    currentY += 6;

    const pillars = ["ENERGIA", "AGUA", "RESIDUOS", "MATERIAIS", "GESTAO"];
    const areaRows = pillars.map((p) => {
      const pScores = diagnostics
        .flatMap((d) => d.pillarScores)
        .filter((ps) => ps.pillar === p)
        .map((ps) => ps.score);

      const pAvg = pScores.length
        ? Math.round(pScores.reduce((a, b) => a + b, 0) / pScores.length)
        : 0;

      let nivel = "Crítico (0-39)";
      if (pAvg >= 90) nivel = "Sustentável (90-100)";
      else if (pAvg >= 70) nivel = "Avançado (70-89)";
      else if (pAvg >= 40) nivel = "Em Desenvolvimento (40-69)";

      return [pillarLabels[p] || p, `${pAvg} / 100`, nivel];
    });

    autoTable(doc, {
      startY: currentY,
      head: [["Pilar de Sustentabilidade", "Nota Média no Período", "Classificação de Maturidade"]],
      body: areaRows,
      theme: "striped",
      headStyles: {
        fillColor: [43, 116, 168], // azul corporativo
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8,
      },
      styles: {
        fontSize: 8,
        cellPadding: 2.5,
        textColor: darkTextColor,
      },
      margin: { left: margin, right: margin },
    });

    currentY = (doc.lastAutoTable?.finalY ?? currentY) + 8;
  }

  // ==========================================
  // 3. SEÇÃO: EVOLUÇÃO DOS DIAGNÓSTICOS (HISTÓRICO)
  // ==========================================
  if (sections.evolucaoDiagnosticos) {
    checkNewPage(doc, 50, pageHeight);
    currentY = getNextY(doc, currentY);

    renderSectionTitle(doc, "3. EVOLUÇÃO CRONOLÓGICA DOS DIAGNÓSTICOS", margin, currentY, primaryColor);
    currentY += 6;

    const histRows = diagnostics.map((d) => {
      const pScoreMap = Object.fromEntries(
        d.pillarScores.map((ps) => [ps.pillar, Math.round(ps.score)])
      );

      return [
        d.dateFormatted,
        `${Math.round(d.overallScore ?? 0)}/100`,
        String(d.maturityLevel || "N/A"),
        d.criticalPillar ? pillarLabels[d.criticalPillar] || d.criticalPillar : "N/A",
        String(pScoreMap["ENERGIA"] ?? "-"),
        String(pScoreMap["AGUA"] ?? "-"),
        String(pScoreMap["RESIDUOS"] ?? "-"),
        String(pScoreMap["MATERIAIS"] ?? "-"),
        String(pScoreMap["GESTAO"] ?? "-"),
      ];
    });

    autoTable(doc, {
      startY: currentY,
      head: [
        [
          "Data",
          "Índice",
          "Maturidade",
          "P. Crítico",
          "Energia",
          "Água",
          "Resíduos",
          "Materiais",
          "Gestão",
        ],
      ],
      body: histRows,
      theme: "grid",
      headStyles: {
        fillColor: [105, 89, 170], // roxo corporativo
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 7.5,
      },
      styles: {
        fontSize: 7.5,
        cellPadding: 2,
        textColor: darkTextColor,
        halign: "center",
      },
      columnStyles: {
        0: { halign: "left" },
        2: { halign: "left" },
        3: { halign: "left" },
      },
      margin: { left: margin, right: margin },
    });

    currentY = (doc.lastAutoTable?.finalY ?? currentY) + 8;
  }

  // ==========================================
  // 4. SEÇÃO: RECOMENDAÇÕES DA IA
  // ==========================================
  if (sections.recomendacoes) {
    checkNewPage(doc, 50, pageHeight);
    currentY = getNextY(doc, currentY);

    renderSectionTitle(doc, "4. RECOMENDAÇÕES & PLANO ESTRATÉGICO DA IA", margin, currentY, primaryColor);
    currentY += 6;

    const plansFound = diagnostics.filter((d) => Boolean(d.actionPlan?.content));

    if (plansFound.length === 0) {
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8.5);
      doc.setTextColor(...mutedTextColor);
      doc.text(
        "Nenhum plano de ação de IA foi gerado para os diagnósticos deste período. Acesse o menu Recomendações para gerar.",
        margin,
        currentY
      );
      currentY += 8;
    } else {
      plansFound.forEach((d) => {
        checkNewPage(doc, 45, pageHeight);
        currentY = getNextY(doc, currentY);

        // Header do diagnóstico específico
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(...primaryColor);
        doc.text(
          `• Recomendações do Diagnóstico de ${d.dateFormatted} (Score: ${Math.round(d.overallScore ?? 0)}/100)`,
          margin,
          currentY
        );
        currentY += 4.5;

        if (d.actionPlan?.summary) {
          doc.setFont("helvetica", "italic");
          doc.setFontSize(8);
          doc.setTextColor(...darkTextColor);
          doc.text(`Síntese: ${d.actionPlan.summary}`, margin + 3, currentY);
          currentY += 4.5;
        }

        // Divide o texto para caber na largura da página
        const cleanContent = (d.actionPlan?.content || "")
          .replace(/[#*`]/g, "")
          .split("\n")
          .filter((line) => line.trim().length > 0)
          .slice(0, 30)
          .join("\n");

        const splitText = doc.splitTextToSize(cleanContent, pageWidth - margin * 2 - 4);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(60, 60, 60);

        for (const line of splitText) {
          if (currentY > pageHeight - 20) {
            doc.addPage();
            currentY = 20;
          }
          doc.text(line, margin + 3, currentY);
          currentY += 3.8;
        }

        currentY += 4;
      });
    }
  }

  // Rodapé em todas as páginas
  addFooter(doc, pageWidth, pageHeight);

  // Baixa o arquivo PDF
  doc.save(`eco_diagnostico_relatorio_${startDate}_${endDate}.pdf`);
}

function renderSectionTitle(
  doc: jsPDF,
  title: string,
  x: number,
  y: number,
  color: [number, number, number]
) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...color);
  doc.text(title, x, y);
}

function checkNewPage(doc: AutoTableDoc, requiredHeight: number, pageHeight: number) {
  const lastY = doc.lastAutoTable?.finalY;
  const currentY = typeof lastY === "number" ? lastY : 20;
  if (currentY + requiredHeight > pageHeight - 16) {
    doc.addPage();
    doc.lastAutoTable = undefined;
  }
}

function getNextY(doc: AutoTableDoc, fallbackY: number): number {
  const lastY = doc.lastAutoTable?.finalY;
  if (typeof lastY === "number") {
    return lastY + 8;
  }
  return fallbackY;
}

function addFooter(doc: jsPDF, pageWidth: number, pageHeight: number) {
  const totalPages = doc.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(203, 213, 225); // #cbd5e1
    doc.setLineWidth(0.3);
    doc.line(14, pageHeight - 12, pageWidth - 14, pageHeight - 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184); // #94a3b8
    doc.text(
      "Eco Diagnóstico • Plataforma de Gestão e Avaliação ESG & Sustentabilidade",
      14,
      pageHeight - 7
    );

    const pageStr = `Página ${i} de ${totalPages}`;
    doc.text(pageStr, pageWidth - 14 - doc.getTextWidth(pageStr), pageHeight - 7);
  }
}
