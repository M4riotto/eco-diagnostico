"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Markdown from "react-markdown";
import { toast } from "sonner";
import { generateAiReport } from "@/app/(dashboard)/_actions/generate-ai-report.ts";
import { parseRecommendationContent } from "./recommendations-parser";
import { Button } from "@/app/_components/ui/button";
import { Badge } from "@/app/_components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/_components/ui/card";
import {
  Sparkles,
  Printer,
  Copy,
  RotateCw,
  Eye,
  AlertTriangle,
  Award,
  Layers,
  Clock,
  Rocket,
  FileText,
  Building2,
  Check,
} from "lucide-react";

interface RecommendationsViewProps {
  diagnosticId: string;
  institutionName: string;
  diagnosticDate: string;
  overallScore: number;
  maturityLevel: string;
  criticalPillarName: string;
  content: string;
  summary?: string | null;
  createdAt?: Date | string | null;
  aiModel?: string | null;
}

export function RecommendationsView({
  diagnosticId,
  institutionName,
  diagnosticDate,
  overallScore,
  maturityLevel,
  criticalPillarName,
  content,
  summary,
  createdAt,
  aiModel = "gemini-3.1-flash-lite",
}: RecommendationsViewProps) {
  const router = useRouter();
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<"cards" | "text">("cards");
  const [copied, setCopied] = useState(false);

  const parsed = parseRecommendationContent(content);

  const formattedAiDate = createdAt
    ? new Date(createdAt).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success("Conteúdo copiado para a área de transferência!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Erro ao copiar conteúdo.");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleRegenerate = async () => {
    const confirm = window.confirm(
      "Deseja realmente gerar um novo relatório com IA para este diagnóstico? O conteúdo anterior será atualizado no banco de dados."
    );
    if (!confirm) return;

    try {
      setIsRegenerating(true);
      toast.info("Regenerando recomendações com a IA... Aguarde.");
      await generateAiReport({
        diagnosticId,
        forceRegenerate: true,
      });
      toast.success("Recomendações atualizadas com sucesso!");
      router.refresh();
    } catch (err: unknown) {
      console.error(err);
      toast.error(
        err instanceof Error ? err.message : "Erro ao regenerar recomendações."
      );
    } finally {
      setIsRegenerating(false);
    }
  };

  const maturityColorMap: Record<string, string> = {
    CRITICO: "bg-red-100 text-red-800 border-red-300",
    EM_DESENVOLVIMENTO: "bg-amber-100 text-amber-800 border-amber-300",
    AVANCADO: "bg-blue-100 text-blue-800 border-blue-300",
    SUSTENTAVEL: "bg-emerald-100 text-emerald-800 border-emerald-300",
  };

  return (
    <div className="flex flex-col gap-6 print:m-0 print:p-0">
      {/* BARRA SUPERIOR DE AÇÕES E METADADOS */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1.5 border-emerald-300 bg-emerald-50 text-emerald-700">
            <Sparkles className="h-3 w-3" />
            IA Especialista ESG
          </Badge>
          <span className="text-xs text-slate-500">
            {formattedAiDate ? `Gerado em ${formattedAiDate}` : "Salvo no banco de dados"}
          </span>
          {aiModel && (
            <span className="text-xs text-slate-400">
              • Modelo: {aiModel}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* TABS DE VISUALIZAÇÃO */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
            <button
              onClick={() => setActiveTab("cards")}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                activeTab === "cards"
                  ? "bg-white text-emerald-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Visualização Estruturada
            </button>
            <button
              onClick={() => setActiveTab("text")}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                activeTab === "text"
                  ? "bg-white text-emerald-700 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Texto Integral
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="text-xs gap-1.5"
            title="Copiar texto"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copiado" : "Copiar"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="text-xs gap-1.5"
            title="Imprimir"
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRegenerate}
            disabled={isRegenerating}
            className="text-xs gap-1.5 text-slate-700 hover:text-emerald-700"
            title="Regenerar relatório com IA"
          >
            <RotateCw className={`h-3.5 w-3.5 ${isRegenerating ? "animate-spin" : ""}`} />
            Regenerar
          </Button>

          <Link href={`/resultados/${diagnosticId}`}>
            <Button size="sm" variant="default" className="text-xs gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white">
              <Eye className="h-3.5 w-3.5" />
              Ver Resultados
            </Button>
          </Link>
        </div>
      </div>

      {/* CABEÇALHO PARA IMPRESSÃO (visível apenas na impressão) */}
      <div className="hidden print:block mb-6 border-b border-slate-300 pb-4">
        <h1 className="text-2xl font-bold text-slate-900">Eco-Diagnóstico — Recomendações e Plano Estratégico</h1>
        <p className="text-sm text-slate-600">
          Instituição: {institutionName} • Diagnóstico: {diagnosticDate} • Score: {overallScore}/100
        </p>
      </div>

      {/* KPI METRICS STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CARD SCORE */}
        <div className="card-dots card-dots-green bg-card-green rounded-xl p-5 text-white flex flex-col justify-between">
          <div className="flex items-center justify-between opacity-90">
            <span className="text-xs font-semibold uppercase tracking-wider">Índice Geral</span>
            <Award className="h-5 w-5" />
          </div>
          <div className="my-2 flex items-baseline gap-1">
            <span className="text-4xl font-extrabold">{overallScore}</span>
            <span className="text-lg opacity-80">/ 100</span>
          </div>
          <div className="text-xs opacity-90">
            Diagnóstico de {diagnosticDate}
          </div>
        </div>

        {/* CARD MATURIDADE */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Maturidade ESG</span>
            <Layers className="h-5 w-5 text-blue-600" />
          </div>
          <div className="my-2">
            <span
              className={`inline-block rounded-full border px-3 py-1 text-sm font-bold ${
                maturityColorMap[maturityLevel] || "bg-slate-100 text-slate-800"
              }`}
            >
              {maturityLevel}
            </span>
          </div>
          <span className="text-xs text-slate-500">
            Classificação pelo índice ponderado
          </span>
        </div>

        {/* CARD PILAR CRÍTICO */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-xs font-semibold uppercase tracking-wider">Ponto Crítico</span>
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          </div>
          <div className="my-2">
            <span className="text-2xl font-bold text-amber-900">{criticalPillarName}</span>
          </div>
          <span className="text-xs text-amber-700">
            Pilar prioritário nas ações recomendadas
          </span>
        </div>

        {/* CARD INSTITUIÇÃO */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Instituição</span>
            <Building2 className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="my-2">
            <span className="text-lg font-bold text-slate-800 line-clamp-1">{institutionName}</span>
          </div>
          <span className="text-xs text-slate-500">
            Relatório customizado pelo Gemini ESG
          </span>
        </div>
      </div>

      {/* SÍNTESE EXECUTIVA RÁPIDA (se disponível) */}
      {summary && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-sm text-emerald-900 flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Síntese do Consultor:</span>{" "}
            <span>{summary}</span>
          </div>
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL: ESTRUTURADO EM CARDS OU TEXTO INTEGRAL */}
      {activeTab === "cards" ? (
        <div className="flex flex-col gap-6">
          {/* SEÇÃO 1: DESCRIÇÃO DO DIAGNÓSTICO */}
          {parsed.descricao && (
            <Card className="border border-slate-200 bg-white shadow-2xs overflow-hidden">
              <CardHeader className="border-b border-slate-100 bg-linear-to-r from-emerald-50/60 to-white pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-slate-900">
                      Descrição do Diagnóstico
                    </CardTitle>
                    <p className="text-xs text-slate-500">
                      Análise executiva do estágio de sustentabilidade da instituição
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed text-sm [&>p]:mb-3 [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-3 [&>li]:mb-1 font-sans">
                  <Markdown>{parsed.descricao}</Markdown>
                </div>
              </CardContent>
            </Card>
          )}

          {/* SEÇÃO 2: PONTOS DE ATENÇÃO */}
          {parsed.pontosAtencao && (
            <Card className="border border-amber-200 bg-white shadow-2xs overflow-hidden">
              <CardHeader className="border-b border-amber-100 bg-linear-to-r from-amber-50/80 to-white pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-slate-900">
                      Pontos de Atenção & Vulnerabilidades
                    </CardTitle>
                    <p className="text-xs text-slate-500">
                      Gargalos operacionais e oportunidades prioritárias de intervenção
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="prose prose-amber max-w-none text-slate-700 leading-relaxed text-sm [&>p]:mb-3 [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-3 [&>li]:mb-1.5 [&>li>strong]:text-amber-900 font-sans">
                  <Markdown>{parsed.pontosAtencao}</Markdown>
                </div>
              </CardContent>
            </Card>
          )}

          {/* SEÇÃO 3: PLANO ESTRATÉGICO DE AÇÃO (HORIZONTES) */}
          <Card className="border border-slate-200 bg-white shadow-2xs overflow-hidden">
            <CardHeader className="border-b border-slate-100 bg-linear-to-r from-emerald-50/50 to-blue-50/50 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <Rocket className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-slate-900">
                    Plano Estratégico de Ação
                  </CardTitle>
                  <p className="text-xs text-slate-500">
                    Roteiro prático com recomendações distribuídas em 3 horizontes temporais
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {parsed.horizontes ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* HORIZONTE 1: CURTO PRAZO */}
                  <div className="flex flex-col rounded-xl border border-emerald-200 bg-emerald-50/30 overflow-hidden transition hover:shadow-md">
                    <div className="border-b border-emerald-200 bg-emerald-100/70 p-4">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-bold text-white">
                          0 a 3 meses
                        </span>
                        <Clock className="h-4 w-4 text-emerald-800" />
                      </div>
                      <h4 className="mt-2 text-base font-bold text-emerald-950">
                        Curto Prazo
                      </h4>
                      <p className="text-xs text-emerald-800">
                        Quick wins imediatos e baixo investimento
                      </p>
                    </div>
                    <div className="flex-1 p-4 text-sm text-slate-700 leading-relaxed prose prose-emerald [&>ul]:list-disc [&>ul]:pl-5 [&>li]:mb-2">
                      <Markdown>{parsed.horizontes.curtoPrazo}</Markdown>
                    </div>
                  </div>

                  {/* HORIZONTE 2: MÉDIO PRAZO */}
                  <div className="flex flex-col rounded-xl border border-blue-200 bg-blue-50/30 overflow-hidden transition hover:shadow-md">
                    <div className="border-b border-blue-200 bg-blue-100/70 p-4">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-700 px-2.5 py-0.5 text-xs font-bold text-white">
                          3 a 6 meses
                        </span>
                        <Layers className="h-4 w-4 text-blue-800" />
                      </div>
                      <h4 className="mt-2 text-base font-bold text-blue-950">
                        Médio Prazo
                      </h4>
                      <p className="text-xs text-blue-800">
                        Melhoria de processos e engajamento
                      </p>
                    </div>
                    <div className="flex-1 p-4 text-sm text-slate-700 leading-relaxed prose prose-blue [&>ul]:list-disc [&>ul]:pl-5 [&>li]:mb-2">
                      <Markdown>{parsed.horizontes.medioPrazo}</Markdown>
                    </div>
                  </div>

                  {/* HORIZONTE 3: LONGO PRAZO */}
                  <div className="flex flex-col rounded-xl border border-purple-200 bg-purple-50/30 overflow-hidden transition hover:shadow-md">
                    <div className="border-b border-purple-200 bg-purple-100/70 p-4">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 rounded-full bg-purple-700 px-2.5 py-0.5 text-xs font-bold text-white">
                          6 a 12 meses
                        </span>
                        <Award className="h-4 w-4 text-purple-800" />
                      </div>
                      <h4 className="mt-2 text-base font-bold text-purple-950">
                        Longo Prazo
                      </h4>
                      <p className="text-xs text-purple-800">
                        Investimentos e preparação para certificação
                      </p>
                    </div>
                    <div className="flex-1 p-4 text-sm text-slate-700 leading-relaxed prose prose-purple [&>ul]:list-disc [&>ul]:pl-5 [&>li]:mb-2">
                      <Markdown>{parsed.horizontes.longoPrazo}</Markdown>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed text-sm [&>p]:mb-3 [&>ul]:list-disc [&>ul]:pl-5 [&>li]:mb-2 font-sans">
                  <Markdown>{parsed.planoAcao || content}</Markdown>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        /* VISUALIZAÇÃO EM TEXTO INTEGRAL MARKDOWN FORMATADO */
        <Card className="border border-slate-200 bg-white p-8 shadow-2xs">
          <div className="prose prose-slate max-w-none text-slate-800 leading-relaxed text-sm [&>h1]:text-xl [&>h1]:font-bold [&>h1]:mt-6 [&>h1]:mb-3 [&>h1]:text-emerald-900 [&>h2]:text-lg [&>h2]:font-bold [&>h2]:mt-4 [&>h2]:mb-2 [&>p]:mb-3 [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-4 [&>li]:mb-1.5">
            <Markdown>{content}</Markdown>
          </div>
        </Card>
      )}
    </div>
  );
}
