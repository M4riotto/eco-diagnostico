"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { generateAiReport } from "@/app/(dashboard)/_actions/generate-ai-report.ts";
import { Button } from "@/app/_components/ui/button";
import { Card } from "@/app/_components/ui/card";
import {
  Sparkles,
  Loader2,
  AlertTriangle,
  Award,
  CheckCircle2,
  Target,
  ArrowRight,
} from "lucide-react";

interface NotGeneratedStateProps {
  diagnosticId: string;
  overallScore: number;
  maturityLevel: string;
  criticalPillarName: string;
  dateFormatted: string;
  institutionName: string;
}

export function NotGeneratedState({
  diagnosticId,
  overallScore,
  maturityLevel,
  criticalPillarName,
  dateFormatted,
  institutionName,
}: NotGeneratedStateProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    try {
      setIsLoading(true);
      toast.info("Processando diagnóstico com a IA... Isso leva alguns segundos.");

      const result = await generateAiReport({
        diagnosticId,
        forceRegenerate: false,
      });

      if (result?.content) {
        toast.success("Plano de ação e recomendações gerados com sucesso!");
        router.refresh();
      } else {
        toast.error("Não foi possível gerar as recomendações. Tente novamente.");
      }
    } catch (err: unknown) {
      console.error(err);
      toast.error(
        err instanceof Error ? err.message : "Erro ao gerar recomendações com IA."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* CARD PRINCIPAL DE CHAMADA */}
      <Card className="overflow-hidden border border-emerald-200 bg-linear-to-br from-emerald-50/80 via-white to-green-50/40 shadow-sm">
        <div className="p-8 sm:p-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
                <Sparkles className="h-7 w-7" />
              </div>
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-800">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Recomendações Pendentes
                </div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Recomendações com Inteligência Artificial ainda não foram geradas
                </h2>
                <p className="max-w-2xl text-sm text-slate-600 leading-relaxed">
                  O diagnóstico da instituição <span className="font-semibold text-slate-800">{institutionName}</span> realizado em <span className="font-semibold text-slate-800">{dateFormatted}</span> está concluído, mas o plano estratégico de ação personalizado pela IA do Eco-Diagnóstico ainda não foi gerado.
                </p>
              </div>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isLoading}
              size="lg"
              className="w-full md:w-auto shrink-0 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 px-6 py-6 text-base font-semibold gap-2.5 transition-all"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Gerando com IA...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  Gerar Recomendações com IA
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>

          {/* RESUMO DOS DADOS DO DIAGNÓSTICO QUE A IA VAI ANALISAR */}
          <div className="mt-8 border-t border-emerald-100 pt-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
              Dados base deste diagnóstico prontos para envio à IA:
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-medium">Índice Geral</span>
                  <Award className="h-4 w-4 text-emerald-600" />
                </div>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900">{overallScore}</span>
                  <span className="text-sm font-semibold text-slate-400">/ 100</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">Maturidade: {maturityLevel}</p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-medium">Pilar Crítico</span>
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                </div>
                <div className="mt-2">
                  <span className="text-xl font-bold text-amber-600">{criticalPillarName}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">Ponto com maior urgência de ação</p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-medium">O que será elaborado</span>
                  <Target className="h-4 w-4 text-purple-600" />
                </div>
                <div className="mt-2">
                  <span className="text-sm font-bold text-purple-700">Plano em 3 Horizontes</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">Curto (0-3m), Médio (3-6m) e Longo prazo</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* BOX INFORMATIVO DE BENEFÍCIOS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-slate-800">Diagnóstico Executivo</h4>
            <p className="text-xs text-slate-600 mt-1">
              Contextualização estratégica do nível atual da empresa e síntese do desempenho.
            </p>
          </div>
        </div>

        <div className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <CheckCircle2 className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-slate-800">Pontos de Atenção ESG</h4>
            <p className="text-xs text-slate-600 mt-1">
              Destaque minucioso dos gargalos operacionais e respostas de menor pontuação.
            </p>
          </div>
        </div>

        <div className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <CheckCircle2 className="h-5 w-5 text-purple-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-slate-800">Ações Acionáveis</h4>
            <p className="text-xs text-slate-600 mt-1">
              Recomendações práticas, desde quick wins imediatos a projetos para certificação.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
