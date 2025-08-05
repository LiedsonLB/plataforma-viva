// src/components/medical-records/RiskZoneChart.tsx
import React from 'react';
// --- CORREÇÃO APLICADA AQUI ---
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend } from 'recharts';
import { AlertTriangle } from 'lucide-react';
import { RISK_LEVELS } from '@/lib/risk-calculator';

interface RiskZoneChartProps {
  riskComponents: {
    mood: number;
    adherence: number;
    assessments: number;
  };
}

export const RiskZoneChart: React.FC<RiskZoneChartProps> = ({ riskComponents }) => {
  const data = [
    { name: 'Humor Baixo', Risco: riskComponents.mood, fill: '#ef4444' },
    { name: 'Baixa Aderência', Risco: riskComponents.adherence, fill: '#f97316' },
    { name: 'Avaliações', Risco: riskComponents.assessments, fill: '#8b5cf6' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          Zonas de Risco
        </CardTitle>
        <CardDescription>
          Principais fatores que contribuem para o risco geral do paciente.
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" domain={[0, 100]} />
            <YAxis type="category" dataKey="name" width={100} />
            <Tooltip cursor={{ fill: 'rgba(239, 246, 255, 0.5)' }} />
            <Legend />
            <ReferenceLine x={RISK_LEVELS.moderate.threshold} stroke="orange" strokeDasharray="3 3" label={{ value: 'Moderado', position: 'insideTop' }} />
            <ReferenceLine x={RISK_LEVELS.high.threshold} stroke="red" strokeDasharray="3 3" label={{ value: 'Alto', position: 'insideTop' }} />
            <Bar dataKey="Risco" barSize={30} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};