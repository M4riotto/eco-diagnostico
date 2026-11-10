"use client";

import { Button } from "@/app/_components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/_components/ui/card";
import { Label } from "@/app/_components/ui/label";
import { Input } from "@/app/_components/ui/input";
import { ReportSections } from "../_utils/report-types";
import {
  FileText,
  Table,
  Printer,
  Calendar,
  CheckSquare,
  Download,
} from "lucide-react";

interface ReportOptionsProps {
  startDate: string;
  endDate: string;
  preset: string;
  sections: ReportSections;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onPresetChange: (preset: "all" | "30d" | "90d" | "year" | "custom") => void;
  onToggleSection: (key: keyof ReportSections) => void;
  onExportPdf: () => void;
  onExportCsv: () => void;
  onPrint: () => void;
  isGeneratingPdf?: boolean;
}

export function ReportOptions({
  startDate,
  endDate,
  preset,
  sections,
  onStartDateChange,
  onEndDateChange,
  onPresetChange,
  onToggleSection,
  onExportPdf,
  onExportCsv,
  onPrint,
  isGeneratingPdf = false,
}: ReportOptionsProps) {
  return (
    <Card className="border border-slate-200 bg-white shadow-2xs">
      <CardHeader className="border-b border-slate-100 pb-4">
        <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Download className="h-4 w-4 text-emerald-600" />
          Configurações do Relatório
        </CardTitle>
        <p className="text-xs text-slate-500">
          Personalize as datas e escolha exatamente o conteúdo que deseja exportar
        </p>
      </CardHeader>

      <CardContent className="p-5 space-y-6">
        {/* 1. SELEÇÃO DE PERÍODO / PRESETS */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider">
            <Calendar className="h-3.5 w-3.5 text-emerald-600" />
            <span>1. Período Analisado</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {[
              { id: "all" as const, label: "Todos" },
              { id: "30d" as const, label: "Últimos 30 dias" },
              { id: "90d" as const, label: "Últimos 90 dias" },
              { id: "year" as const, label: "Este ano" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onPresetChange(p.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition border ${
                  preset === p.id
                    ? "border-emerald-600 bg-emerald-50 text-emerald-800 shadow-2xs"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* DATAS DE INÍCIO E FIM */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <Label htmlFor="startDate" className="text-2xs text-slate-500 font-semibold">
                Data Inicial (De):
              </Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => onStartDateChange(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="endDate" className="text-2xs text-slate-500 font-semibold">
                Data Final (Até):
              </Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => onEndDateChange(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
          </div>
        </div>

        {/* 2. SELEÇÃO DE SEÇÕES A INCLUIR */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider">
            <CheckSquare className="h-3.5 w-3.5 text-emerald-600" />
            <span>2. Conteúdo a Incluir</span>
          </div>

          <div className="space-y-2">
            {/* RESUMO GERAL */}
            <label
              onClick={() => onToggleSection("resumoGeral")}
              className={`flex items-start gap-3 rounded-lg border p-2.5 cursor-pointer transition select-none ${
                sections.resumoGeral
                  ? "border-emerald-300 bg-emerald-50/50 text-slate-900"
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              }`}
            >
              <input
                type="checkbox"
                checked={sections.resumoGeral}
                onChange={() => {}}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <div className="flex-1">
                <span className="text-xs font-bold block">Resumo Geral</span>
                <span className="text-2xs text-slate-500 block">
                  Índice médio, maturidade ESG, pilar crítico e evolução
                </span>
              </div>
            </label>

            {/* GRÁFICO POR ÁREA */}
            <label
              onClick={() => onToggleSection("graficoPorArea")}
              className={`flex items-start gap-3 rounded-lg border p-2.5 cursor-pointer transition select-none ${
                sections.graficoPorArea
                  ? "border-emerald-300 bg-emerald-50/50 text-slate-900"
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              }`}
            >
              <input
                type="checkbox"
                checked={sections.graficoPorArea}
                onChange={() => {}}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <div className="flex-1">
                <span className="text-xs font-bold block">Gráfico por Área / Pilares</span>
                <span className="text-2xs text-slate-500 block">
                  Notas de Energia, Água, Resíduos, Materiais e Gestão
                </span>
              </div>
            </label>

            {/* EVOLUÇÃO DOS DIAGNÓSTICOS */}
            <label
              onClick={() => onToggleSection("evolucaoDiagnosticos")}
              className={`flex items-start gap-3 rounded-lg border p-2.5 cursor-pointer transition select-none ${
                sections.evolucaoDiagnosticos
                  ? "border-emerald-300 bg-emerald-50/50 text-slate-900"
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              }`}
            >
              <input
                type="checkbox"
                checked={sections.evolucaoDiagnosticos}
                onChange={() => {}}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <div className="flex-1">
                <span className="text-xs font-bold block">Evolução dos Diagnósticos</span>
                <span className="text-2xs text-slate-500 block">
                  Histórico cronológico e tabela completa com todos os diagnósticos
                </span>
              </div>
            </label>

            {/* RECOMENDAÇÕES */}
            <label
              onClick={() => onToggleSection("recomendacoes")}
              className={`flex items-start gap-3 rounded-lg border p-2.5 cursor-pointer transition select-none ${
                sections.recomendacoes
                  ? "border-emerald-300 bg-emerald-50/50 text-slate-900"
                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
              }`}
            >
              <input
                type="checkbox"
                checked={sections.recomendacoes}
                onChange={() => {}}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <div className="flex-1">
                <span className="text-xs font-bold block">Recomendações e Planos de Ação (IA)</span>
                <span className="text-2xs text-slate-500 block">
                  Diretrizes estratégicas elaboradas pelo modelo de inteligência artificial
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* 3. BOTÕES DE EXPORTAÇÃO */}
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <Button
            type="button"
            onClick={onExportPdf}
            disabled={isGeneratingPdf}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs py-5 gap-2 shadow-sm"
          >
            <FileText className="h-4 w-4" />
            {isGeneratingPdf ? "Gerando PDF..." : "Gerar Documento em PDF (.pdf)"}
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onExportCsv}
              className="w-full text-xs gap-1.5 border-slate-300 text-slate-700 hover:border-emerald-500 hover:text-emerald-800"
            >
              <Table className="h-4 w-4 text-emerald-600" />
              Exportar CSV (.csv)
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={onPrint}
              className="w-full text-xs gap-1.5 border-slate-300 text-slate-700 hover:border-emerald-500 hover:text-emerald-800"
            >
              <Printer className="h-4 w-4 text-slate-600" />
              Imprimir
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
