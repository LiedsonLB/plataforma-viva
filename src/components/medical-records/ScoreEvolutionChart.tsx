// src/components/medical-records/ScoreEvolutionChart.tsx
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { Assessment } from '@/types/patient';

interface ScoreEvolutionChartProps {
  assessments: Assessment[];
}

export const ScoreEvolutionChart: React.FC<ScoreEvolutionChartProps> = ({ assessments }) => {
  const formattedData = assessments
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(a => ({
      date: new Date(a.date).toLocaleDateString('pt-BR'),
      Depressão: a.type.includes('depression') ? a.score : null,
      Ansiedade: a.type.includes('anxiety') ? a.score : null,
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-600" />
          Evolução das Escalas
        </CardTitle>
         <CardDescription>
          Acompanhamento das pontuações de depressão e ansiedade ao longo do tempo.
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={formattedData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="Depressão" stroke="#ef4444" connectNulls />
            <Line type="monotone" dataKey="Ansiedade" stroke="#f97316" connectNulls />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};