export interface StrategicPlanHorizons {
  curtoPrazo: string;
  medioPrazo: string;
  longoPrazo: string;
}

export interface ParsedRecommendation {
  descricao: string;
  pontosAtencao: string;
  planoAcao: string;
  horizontes?: StrategicPlanHorizons;
  rawContent: string;
  hasStructure: boolean;
}

/**
 * Utilitário para extrair seções estruturadas da resposta do Gemini
 * baseado nos cabeçalhos gerados pelo prompt do sistema:
 * # 📋 Descrição do Diagnóstico
 * # ⚠️ Pontos de Atenção
 * # 🎯 Plano Estratégico de Ação
 */
export function parseRecommendationContent(markdown: string): ParsedRecommendation {
  if (!markdown || typeof markdown !== "string") {
    return {
      descricao: "",
      pontosAtencao: "",
      planoAcao: "",
      rawContent: markdown || "",
      hasStructure: false,
    };
  }

  // Normaliza quebras de linha
  const normalized = markdown.replace(/\r\n/g, "\n");

  // Regex para encontrar as 3 seções principais por títulos H1/H2
  const descMatch = normalized.match(/#+\s*(?:📋\s*)?Descri[çc][ãa]o(?:[^\n]*)\n([\s\S]*?)(?=#+\s*(?:⚠️|🎯|Pontos|Plano|$))/i);
  const atencaoMatch = normalized.match(/#+\s*(?:⚠️\s*)?Pontos de Aten[çc][ãa]o(?:[^\n]*)\n([\s\S]*?)(?=#+\s*(?:🎯|Plano|$))/i);
  const planoMatch = normalized.match(/#+\s*(?:🎯\s*)?Plano Estrat[ée]gico(?:[^\n]*)\n([\s\S]*?)$/i);

  const descricao = descMatch ? descMatch[1].trim() : "";
  const pontosAtencao = atencaoMatch ? atencaoMatch[1].trim() : "";
  const planoAcao = planoMatch ? planoMatch[1].trim() : "";

  let horizontes: StrategicPlanHorizons | undefined;

  if (planoAcao) {
    const curtoMatch = planoAcao.match(/(?:\*\*|###)?\s*Curto Prazo[^\n:]*[:*]*(?:[\s\S]*?)(?=(?:\*\*|###)?\s*M[ée]dio Prazo|$)/i);
    const medioMatch = planoAcao.match(/(?:\*\*|###)?\s*M[ée]dio Prazo[^\n:]*[:*]*(?:[\s\S]*?)(?=(?:\*\*|###)?\s*Longo Prazo|$)/i);
    const longoMatch = planoAcao.match(/(?:\*\*|###)?\s*Longo Prazo[^\n:]*[:*]*(?:[\s\S]*?)$/i);

    if (curtoMatch || medioMatch || longoMatch) {
      horizontes = {
        curtoPrazo: curtoMatch ? cleanHorizonText(curtoMatch[0], "Curto Prazo") : "",
        medioPrazo: medioMatch ? cleanHorizonText(medioMatch[0], "Médio Prazo") : "",
        longoPrazo: longoMatch ? cleanHorizonText(longoMatch[0], "Longo Prazo") : "",
      };
    }
  }

  const hasStructure = Boolean(descricao || pontosAtencao || planoAcao);

  return {
    descricao: descricao || (hasStructure ? "" : normalized),
    pontosAtencao,
    planoAcao,
    horizontes,
    rawContent: normalized,
    hasStructure,
  };
}

function cleanHorizonText(text: string, titleToRemove: string): string {
  // Remove o título inicial da linha do horizonte (ex: "**Curto Prazo (0 a 3 meses):**")
  const regex = new RegExp(`^.*?${titleToRemove}[^\\n:]*[:*]*\\s*`, "i");
  return text.replace(regex, "").trim();
}
