// src/lib/risk-calculator.ts
import { ComprehensivePatient } from "@/types/enhanced-patient";
import { Assessment } from "@/types/patient";

// --- CONFIGURAÇÕES DE RISCO ---
// Define o peso de cada fator na pontuação geral de risco. A soma deve ser 1.
const RISK_WEIGHTS = {
  mood: 0.4,       // O humor recente tem o maior peso
  adherence: 0.2,  // A aderência ao tratamento
  assessments: 0.4 // As últimas avaliações de depressão/ansiedade
};

// Define os limites para cada nível de risco (de 0 a 100)
export const RISK_LEVELS = {
  low: { threshold: 40, label: "Baixo", color: "text-green-600" },
  moderate: { threshold: 60, label: "Moderado", color: "text-yellow-600" },
  high: { threshold: 80, label: "Alto", color: "text-orange-600" },
  critical: { threshold: 100, label: "Crítico", color: "text-red-600" },
};

// --- FUNÇÕES DE CÁLCULO ---

/**
 * Normaliza uma pontuação de avaliação (como BDI, BAI) para uma escala de 0-100.
 * Pontuações mais altas em escalas de depressão/ansiedade resultam em um valor normalizado maior.
 */
const normalizeAssessmentScore = (score: number, maxScore: number): number => {
  return (score / maxScore) * 100;
};

/**
 * Calcula a pontuação de risco com base nas últimas avaliações de depressão e ansiedade.
 */
const getAssessmentsRiskScore = (assessments: Assessment[]): number => {
  const depressionAssessments = assessments.filter(a => a.type.includes('depression'));
  const anxietyAssessments = assessments.filter(a => a.type.includes('anxiety'));

  const lastDepression = depressionAssessments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  const lastAnxiety = anxietyAssessments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

  let score = 0;
  let count = 0;

  if (lastDepression) {
    score += normalizeAssessmentScore(lastDepression.score, lastDepression.maxScore);
    count++;
  }
  if (lastAnxiety) {
    score += normalizeAssessmentScore(lastAnxiety.score, lastAnxiety.maxScore);
    count++;
  }

  return count > 0 ? score / count : 0; // Retorna a média dos scores normalizados
};

/**
 * Calcula o Risco Geral do Paciente com base em múltiplas métricas.
 * Retorna um score de 0 a 100 e o nível correspondente.
 */
export const calculateOverallRisk = (patient: ComprehensivePatient) => {
  // 1. Risco do Humor: Inverte a escala (10 = 0 risco, 0 = 100 risco)
  const moodScore = (10 - (patient.averageMood || 5)) * 10;

  // 2. Risco da Aderência: Inverte a escala (100% = 0 risco, 0% = 100 risco)
  const adherenceScore = 100 - (patient.adherenceRate || 80);

  // 3. Risco das Avaliações Psicológicas
  const assessmentScore = getAssessmentsRiskScore(patient.assessments || []);
  
  // 4. Cálculo Ponderado do Risco Final
  const overallRiskScore = 
    moodScore * RISK_WEIGHTS.mood +
    adherenceScore * RISK_WEIGHTS.adherence +
    assessmentScore * RISK_WEIGHTS.assessments;

  // 5. Determina o Nível de Risco
  let riskLevel = RISK_LEVELS.low;
  if (overallRiskScore > RISK_LEVELS.low.threshold) riskLevel = RISK_LEVELS.moderate;
  if (overallRiskScore > RISK_LEVELS.moderate.threshold) riskLevel = RISK_LEVELS.high;
  if (overallRiskScore > RISK_LEVELS.high.threshold) riskLevel = RISK_LEVELS.critical;

  return {
    score: Math.round(overallRiskScore),
    level: riskLevel,
    components: {
      mood: Math.round(moodScore),
      adherence: Math.round(adherenceScore),
      assessments: Math.round(assessmentScore),
    }
  };
};

/**
 * Gera uma interpretação textual (simulando IA) do estado do paciente.
 */
export const generateInterpretation = (patient: ComprehensivePatient, risk) => {
    let interpretation = `Paciente ${patient.name} apresenta um nível de risco **${risk.level.label}** (${risk.score}/100). `;

    if (risk.level.label === 'Crítico' || risk.level.label === 'Alto') {
        interpretation += "Atenção imediata é recomendada. ";
    }

    const mainContributor = Object.keys(risk.components).reduce((a, b) => risk.components[a] > risk.components[b] ? a : b);
    
    switch (mainContributor) {
        case 'mood':
            interpretation += `O principal fator de risco é o **humor baixo** (score de risco ${risk.components.mood}). `;
            break;
        case 'assessments':
            interpretation += `As pontuações elevadas nas últimas **avaliações psicológicas** são o principal fator de risco (score ${risk.components.assessments}). `;
            break;
        case 'adherence':
            interpretation += `A **baixa aderência** ao tratamento é um ponto de atenção (score de risco ${risk.components.adherence}). `;
            break;
    }

    if (patient.improvementRate && patient.improvementRate > 0) {
        interpretation += `Apesar do risco, nota-se uma **tendência de melhora** geral de ${patient.improvementRate}%.`;
    } else if (patient.improvementRate && patient.improvementRate < 0) {
        interpretation += `Observa-se uma **tendência de piora** de ${Math.abs(patient.improvementRate)}%, o que demanda atenção.`;
    }

    return interpretation;
}