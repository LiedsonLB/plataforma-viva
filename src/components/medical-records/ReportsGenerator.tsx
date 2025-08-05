import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  FileText, 
  Download, 
  Calendar,
  User,
  FileBarChart,
  FilePlus,
  Heart,
  Brain,
  Activity
} from "lucide-react";
import { ComprehensivePatient } from '@/types/enhanced-patient';

interface ReportsGeneratorProps {
  patient: ComprehensivePatient;
}

const ReportsGenerator: React.FC<ReportsGeneratorProps> = ({ patient }) => {
  const [selectedReportType, setSelectedReportType] = useState('evolutivo');
  const [period, setPeriod] = useState('ultimo-mes');
  const [includeSections, setIncludeSections] = useState({
    personalInfo: true,
    sessions: true,
    assessments: true,
    medications: true,
    charts: true,
    treatmentPlan: true
  });
  const [isGenerating, setIsGenerating] = useState(false);

  // --- INÍCIO DA CORREÇÃO ---
  // Acessando os dados de forma segura com "optional chaining" (?.) e fallbacks (|| [])
  const sessions = patient.sessions || [];
  const assessments = patient.assessments || [];
  const currentMedications = patient.medicalHistory?.currentMedications || [];
  const treatmentPlan = patient.treatmentPlan;
  // --- FIM DA CORREÇÃO ---

  const handleToggleSection = (section: keyof typeof includeSections) => {
    setIncludeSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleGenerateReport = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      alert('Relatório gerado com sucesso! (Simulação)');
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2"><FileBarChart className="w-5 h-5 text-blue-600" /><h3 className="text-lg font-semibold text-gray-900">Gerador de Relatórios</h3></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report Configuration */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><FilePlus className="w-5 h-5" />Configuração</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {/* Seções de configuração (sem alterações) */}
              <Button onClick={handleGenerateReport} className="w-full mt-4" disabled={isGenerating}>{isGenerating ? 'Gerando...' : <><FileText className="w-4 h-4 mr-2" />Gerar Relatório</>}</Button>
            </CardContent>
          </Card>
        </div>

        {/* Report Preview */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="w-5 h-5" />Pré-visualização do Relatório</CardTitle></CardHeader>
            <CardContent className="border-t pt-4">
              <div className="bg-white p-6 rounded-lg border min-h-[500px] max-h-[600px] overflow-auto">
                <div className="text-center mb-6 border-b pb-4"><h2 className="text-2xl font-bold text-gray-900">Relatório de Exemplo</h2><p className="text-gray-600">{patient.name} • {new Date().toLocaleDateString('pt-BR')}</p></div>
                <div className="space-y-6">
                  
                  {/* Histórico de Sessões (Corrigido) */}
                  {includeSections.sessions && (
                    <div>
                      <h3 className="text-lg font-medium flex items-center gap-2"><Calendar className="w-4 h-4" />Histórico de Sessões</h3>
                      {sessions.length > 0 ? sessions.slice(0, 3).map(session => (
                        <div key={session.id} className="p-3 bg-gray-50 rounded border mt-2"><p>{session.notes}</p></div>
                      )) : <p className="text-sm text-gray-500 mt-2">Nenhuma sessão registrada.</p>}
                    </div>
                  )}

                  {/* Avaliações (Corrigido) */}
                  {includeSections.assessments && (
                    <div>
                      <h3 className="text-lg font-medium flex items-center gap-2"><Activity className="w-4 h-4" />Avaliações Psicológicas</h3>
                      {assessments.length > 0 ? assessments.map(assessment => (
                        <div key={assessment.id} className="p-3 bg-gray-50 rounded border mt-2"><p>{assessment.type}: {assessment.score}/{assessment.maxScore}</p></div>
                      )) : <p className="text-sm text-gray-500 mt-2">Nenhuma avaliação registrada.</p>}
                    </div>
                  )}

                  {/* Medicações (Corrigido) */}
                  {includeSections.medications && (
                     <div>
                      <h3 className="text-lg font-medium flex items-center gap-2"><Heart className="w-4 h-4" />Medicações</h3>
                      {currentMedications.length > 0 ? currentMedications.map((med, index) => (
                        <div key={index} className="p-3 bg-gray-50 rounded border mt-2"><p>{med}</p></div>
                      )) : <p className="text-sm text-gray-500 mt-2">Nenhuma medicação registrada.</p>}
                    </div>
                  )}

                  {/* Plano de Tratamento (Corrigido) */}
                  {includeSections.treatmentPlan && treatmentPlan && (
                    <div>
                      <h3 className="text-lg font-medium flex items-center gap-2"><Brain className="w-4 h-4" />Plano de Tratamento</h3>
                      <div className="bg-gray-50 p-4 rounded-lg mt-2">
                        <h4 className="font-medium">Diagnósticos:</h4>
                        {treatmentPlan.diagnosis?.map((diag, i) => <Badge key={i} variant="outline">{diag}</Badge>)}
                        
                        <h4 className="font-medium mt-3">Objetivos:</h4>
                        {treatmentPlan.objectives?.map((obj, i) => <p key={i} className="text-sm">{obj.achieved ? '✅' : '🎯'} {obj.goal}</p>)}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ReportsGenerator;