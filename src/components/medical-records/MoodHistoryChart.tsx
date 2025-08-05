// src/components/medical-records/MoodHistoryChart.tsx
import React from 'react';
// --- CORREÇÃO APLICADA AQUI ---
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Heart } from 'lucide-react';
import { TherapySession } from '@/types/patient';

interface MoodHistoryChartProps {
  sessions: TherapySession[];
}

export const MoodHistoryChart: React.FC<MoodHistoryChartProps> = ({ sessions }) => {
  const chartData = sessions
    .filter(session => session.status === 'completed' && session.mood != null)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(session => ({
      date: new Date(session.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      Humor: session.mood,
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-600" />
          Histórico de Humor por Sessão
        </CardTitle>
        <CardDescription>
          Correlação entre as datas das sessões e o humor relatado pelo paciente (escala 0-10).
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 10]} width={30} />
            <Tooltip 
              formatter={(value) => [`${value}/10`, 'Humor']}
              labelFormatter={(label) => `Data: ${label}`}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="Humor" 
              stroke="#ef4444" 
              strokeWidth={3}
              activeDot={{ r: 8 }} 
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};