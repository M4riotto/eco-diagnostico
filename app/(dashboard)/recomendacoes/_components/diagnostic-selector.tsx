"use client";

import { useRouter } from "next/navigation";
import { Calendar, CheckCircle2, ChevronDown } from "lucide-react";

export interface DiagnosticOption {
  id: string;
  date: string;
  score: number;
  hasPlan: boolean;
  institutionName?: string;
}

interface DiagnosticSelectorProps {
  diagnostics: DiagnosticOption[];
  currentId: string;
}

export function DiagnosticSelector({
  diagnostics,
  currentId,
}: DiagnosticSelectorProps) {
  const router = useRouter();

  const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    if (selectedId && selectedId !== currentId) {
      router.push(`/recomendacoes?id=${selectedId}`);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
        <Calendar className="h-4 w-4 text-emerald-600" />
        <span>Diagnóstico selecionado:</span>
      </div>

      <div className="relative min-w-[260px] max-w-full">
        <select
          value={currentId}
          onChange={handleSelect}
          className="w-full appearance-none rounded-lg border border-slate-300 bg-white px-3.5 py-2 pr-9 text-sm font-medium text-slate-800 shadow-sm transition hover:border-emerald-500 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        >
          {diagnostics.map((d) => (
            <option key={d.id} value={d.id}>
              {d.date} — Índice: {d.score}/100 {d.hasPlan ? "(Recomendações prontas)" : "(Sem recomendações)"}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>

      {diagnostics.find((d) => d.id === currentId)?.hasPlan && (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
          IA Gerada
        </span>
      )}
    </div>
  );
}
