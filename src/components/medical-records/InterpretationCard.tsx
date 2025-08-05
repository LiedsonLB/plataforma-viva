// src/components/medical-records/InterpretationCard.tsx
import React from 'react';
// --- CORREÇÃO APLICADA AQUI ---
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from '@/components/ui/badge';
import { Brain } from 'lucide-react';

interface InterpretationCardProps {
  interpretation: string;
  riskLevel: { label: string; color: string; };
}

export const InterpretationCard: React.FC<InterpretationCardProps> = ({ interpretation, riskLevel }) => {
  return (
    <Card className="bg-blue-50 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-800">
            <Brain className="w-5 h-5" />
            Interpretação (Análise IA)
          </div>
          <Badge className={`${riskLevel.color.replace('text-', 'bg-').replace('600', '100')} ${riskLevel.color} border`}>
            Risco: {riskLevel.label}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-700" dangerouslySetInnerHTML={{ __html: interpretation.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
      </CardContent>
    </Card>
  );
};