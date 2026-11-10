"use client";

import { useState, useMemo } from "react";
import { format, subDays, startOfYear, parseISO, isAfter, isBefore, startOfDay, endOfDay } from "date-fns";
import { toast } from "sonner";
import {
  DiagnosticReportItem,
  InstitutionReportData,
  ReportSections,
} from "../_utils/report-types";
import { ReportOptions } from "./report-options";
import { ReportPreview } from "./report-preview";
import { generateCsvReport } from "../_utils/export-csv";
import { generatePdfReport } from "../_utils/export-pdf";

interface ReportGeneratorProps {
  institution?: InstitutionReportData | null;
  diagnostics: DiagnosticReportItem[];
}

export function ReportGenerator({
  institution,
  diagnostics,
}: ReportGeneratorProps) {
  const todayStr = format(new Date(), "yyyy-MM-dd");

  // Define data inicial inicializada (padrão: início do ano ou 90 dias atrás)
  const defaultStartStr = diagnostics.length > 0
    ? format(new Date(diagnostics[diagnostics.length - 1].createdAt), "yyyy-MM-dd")
    : format(startOfYear(new Date()), "yyyy-MM-dd");

  const [preset, setPreset] = useState<"all" | "30d" | "90d" | "year" | "custom">("all");
  const [startDate, setStartDate] = useState<string>(defaultStartStr);
  const [endDate, setEndDate] = useState<string>(todayStr);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const [sections, setSections] = useState<ReportSections>({
    resumoGeral: true,
    graficoPorArea: true,
    recomendacoes: true,
    evolucaoDiagnosticos: true,
  });

  const handlePresetChange = (newPreset: "all" | "30d" | "90d" | "year" | "custom") => {
    setPreset(newPreset);
    const now = new Date();
    setEndDate(format(now, "yyyy-MM-dd"));

    if (newPreset === "all") {
      setStartDate(defaultStartStr);
    } else if (newPreset === "30d") {
      setStartDate(format(subDays(now, 30), "yyyy-MM-dd"));
    } else if (newPreset === "90d") {
      setStartDate(format(subDays(now, 90), "yyyy-MM-dd"));
    } else if (newPreset === "year") {
      setStartDate(format(startOfYear(now), "yyyy-MM-dd"));
    }
  };

  const handleStartDateChange = (date: string) => {
    setPreset("custom");
    setStartDate(date);
  };

  const handleEndDateChange = (date: string) => {
    setPreset("custom");
    setEndDate(date);
  };

  const handleToggleSection = (key: keyof ReportSections) => {
    setSections((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      // Pelo menos 1 seção deve ficar selecionada
      const anySelected = Object.values(next).some(Boolean);
      if (!anySelected) {
        toast.warning("Selecione pelo menos uma seção para o relatório.");
        return prev;
      }
      return next;
    });
  };

  // Filtragem dos diagnósticos pelo intervalo de datas
  const filteredDiagnostics = useMemo(() => {
    if (!startDate && !endDate) return diagnostics;

    const start = startDate ? startOfDay(parseISO(startDate)) : null;
    const end = endDate ? endOfDay(parseISO(endDate)) : null;

    return diagnostics.filter((d) => {
      const date = new Date(d.createdAt);
      if (start && isBefore(date, start)) return false;
      if (end && isAfter(date, end)) return false;
      return true;
    });
  }, [diagnostics, startDate, endDate]);

  const handleExportPdf = () => {
    try {
      setIsGeneratingPdf(true);
      toast.info("Gerando documento PDF... O download iniciará em instantes.");

      generatePdfReport({
        institution,
        diagnostics: filteredDiagnostics,
        sections,
        startDate: format(parseISO(startDate), "dd/MM/yyyy"),
        endDate: format(parseISO(endDate), "dd/MM/yyyy"),
      });

      toast.success("Relatório em PDF gerado com sucesso!");
    } catch (err: unknown) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Erro ao gerar PDF.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleExportCsv = () => {
    try {
      toast.info("Exportando dados em formato CSV para o Excel...");

      generateCsvReport({
        institution,
        diagnostics: filteredDiagnostics,
        sections,
        startDate: format(parseISO(startDate), "dd/MM/yyyy"),
        endDate: format(parseISO(endDate), "dd/MM/yyyy"),
      });

      toast.success("Arquivo CSV exportado com sucesso!");
    } catch (err: unknown) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Erro ao exportar CSV.");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* PAINEL DE CONTROLE / OPÇÕES (ESQUERDA) */}
      <div className="lg:col-span-1 print:hidden">
        <ReportOptions
          startDate={startDate}
          endDate={endDate}
          preset={preset}
          sections={sections}
          onStartDateChange={handleStartDateChange}
          onEndDateChange={handleEndDateChange}
          onPresetChange={handlePresetChange}
          onToggleSection={handleToggleSection}
          onExportPdf={handleExportPdf}
          onExportCsv={handleExportCsv}
          onPrint={handlePrint}
          isGeneratingPdf={isGeneratingPdf}
        />
      </div>

      {/* PRÉ-VISUALIZAÇÃO DO DOCUMENTO (DIREITA) */}
      <div className="lg:col-span-2">
        <ReportPreview
          institution={institution}
          diagnostics={filteredDiagnostics}
          sections={sections}
          startDate={startDate ? format(parseISO(startDate), "dd/MM/yyyy") : "Início"}
          endDate={endDate ? format(parseISO(endDate), "dd/MM/yyyy") : "Fim"}
        />
      </div>
    </div>
  );
}
