// src/components/medical-records/ChartsTab.tsx
import React from 'react';
import { ComprehensivePatient } from '@/types/enhanced-patient';
import { calculateOverallRisk, generateInterpretation } from '@/lib/risk-calculator';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";


// Importa os novos componentes de gráfico
import { InterpretationCard } from './InterpretationCard';
import { RiskZoneChart } from './RiskZoneChart';
import { ScoreEvolutionChart } from './ScoreEvolutionChart';
import { MoodHistoryChart } from './MoodHistoryChart'; // <-- Importa o novo gráfico

interface ChartsTabProps {
  patient: ComprehensivePatient;
}

const ChartsTab: React.FC<ChartsTabProps> = ({ patient }) => {
  // --- LÓGICA CENTRALIZADA DE CÁLCULO ---
  const riskAnalysis = calculateOverallRisk(patient);
  const interpretation = generateInterpretation(patient, riskAnalysis);

  // Dados para o Gráfico de Radar (Progresso Geral)
  const objectives = patient.treatmentPlan?.objectives || [];
  const achievedObjectives = objectives.filter(obj => obj.achieved).length;
  const objectivesScore = objectives.length > 0 ? (achievedObjectives / objectives.length) * 100 : 0;
  const techniquesScore = (patient.treatmentPlan?.techniques?.length || 0) > 0 ? 75 : 20;
  const progressData = [
    { area: 'Humor', score: (patient.averageMood || 0) * 10, fullMark: 100 },
    { area: 'Aderência', score: patient.adherenceRate || 0, fullMark: 100 },
    { area: 'Melhora', score: patient.improvementRate || 0, fullMark: 100 },
    { area: 'Técnicas', score: techniquesScore, fullMark: 100 },
    { area: 'Objetivos', score: objectivesScore, fullMark: 100 },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Card de Interpretação */}
      <InterpretationCard interpretation={interpretation} riskLevel={riskAnalysis.level} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 2. Gráfico de Zonas de Risco */}
        <RiskZoneChart riskComponents={riskAnalysis.components} />

        {/* 3. Gráfico de Histórico de Humor (NOVO) */}
        <MoodHistoryChart sessions={patient.sessions || []} />

        {/* 4. Gráfico de Evolução das Escalas */}
        <ScoreEvolutionChart assessments={patient.assessments || []} />
        
        {/* 5. Gráfico Radar de Progresso Geral */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-600" />
              Análise de Progresso Geral
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={progressData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="area" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar
                  name="Progresso do Paciente"
                  dataKey="score"
                  stroke="#8884d8"
                  fill="#8884d8"
                  fillOpacity={0.6}
                />
                <Legend />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ChartsTab;