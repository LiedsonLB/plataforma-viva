import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, 
  Heart, 
  Brain, 
  Calendar, 
  FileText,
  TrendingUp,
  Shield,
  Phone,
  Mail,
  AlertTriangle,
  Pill,
  Target,
  CheckCircle,
  Clock
} from "lucide-react";
import { ComprehensivePatient } from '@/types/enhanced-patient';
import MedicalHistoryTab from './MedicalHistoryTab';
import SessionsTab from './SessionsTab';
import AssessmentsTab from './AssessmentsTab';
import ChartsTab from './ChartsTab';
import DocumentsTab from './DocumentsTab';
import AlertsManager from './AlertsManager';
import ReportsGenerator from './ReportsGenerator';
import TreatmentPlanManager from '../patient-management/TreatmentPlanManager';
import { calculateOverallRisk, generateInterpretation } from '@/lib/risk-calculator';
import { InterpretationCard } from './InterpretationCard';

interface PatientDashboardProps {
  patient: ComprehensivePatient;
  onUpdatePatient: (patient: ComprehensivePatient) => void;
}

const PatientDashboard: React.FC<PatientDashboardProps> = ({ patient, onUpdatePatient }) => {
  const [activeTab, setActiveTab] = useState('overview');

  const riskAnalysis = calculateOverallRisk(patient);
  const riskLevel = riskAnalysis.level;
  const riskScore = riskAnalysis.score;
  const interpretation = generateInterpretation(patient, riskAnalysis);
  
  const lastSession = patient.sessions && patient.sessions.length > 0
    ? [...patient.sessions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
    : null;
    
  const activeAlerts = patient.alerts?.filter(alert => alert.isActive) || [];
  
  const nextAppointment = [...(patient.appointments || [])]
    .filter(apt => new Date(apt.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

  const getRiskBadgeVariant = (label: string) => {
    switch (label.toLowerCase()) {
      case 'crítico': return 'destructive';
      case 'alto': return 'destructive';
      case 'moderado': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Patient Info */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{patient.name}</h1>
              <p className="text-gray-600">{patient.age} anos • {patient.gender}</p>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1"><Phone className="w-4 h-4 text-gray-500" /><span className="text-sm text-gray-600">{patient.phone}</span></div>
                <div className="flex items-center gap-1"><Mail className="w-4 h-4 text-gray-500" /><span className="text-sm text-gray-600">{patient.email}</span></div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={patient.status === 'active' ? 'default' : 'secondary'} className="capitalize">{patient.status}</Badge>
            <Badge variant={patient.priority === 'urgent' ? 'destructive' : 'outline'} className="capitalize">{patient.priority}</Badge>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
            <CardContent className="p-4 flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-600">Sessões Realizadas</p>
                    <p className="text-2xl font-bold">{patient.totalSessions || 0}</p>
                </div>
                <Calendar className="w-8 h-8 text-blue-500" />
            </CardContent>
        </Card>
        <Card>
            <CardContent className="p-4 flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-600">Humor Médio</p>
                    <p className="text-2xl font-bold">{(patient.averageMood || 0).toFixed(1)}/10</p>
                </div>
                <Heart className="w-8 h-8 text-red-500" />
            </CardContent>
        </Card>
        <Card>
            <CardContent className="p-4 flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-600">Nível de Risco</p>
                    <div className="flex items-center gap-2">
                      <p className="text-2xl font-bold">{riskScore}/100</p>
                      <Badge variant={getRiskBadgeVariant(riskLevel.label)} className="capitalize">{riskLevel.label}</Badge>
                    </div>
                </div>
                <Shield className="w-8 h-8 text-purple-500" />
            </CardContent>
        </Card>
        <Card>
            <CardContent className="p-4 flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-600">Aderência</p>
                    <p className="text-2xl font-bold">{patient.adherenceRate || 0}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500" />
            </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-9">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="treatmentPlan">Plano Terapêutico</TabsTrigger>
          <TabsTrigger value="history">Histórico</TabsTrigger>
          <TabsTrigger value="sessions">Sessões</TabsTrigger>
          <TabsTrigger value="assessments">Avaliações</TabsTrigger>
          <TabsTrigger value="charts">Gráficos</TabsTrigger>
          <TabsTrigger value="documents">Documentos</TabsTrigger>
          <TabsTrigger value="alerts">Alertas</TabsTrigger>
          <TabsTrigger value="reports">Relatórios</TabsTrigger>
        </TabsList>
        
        {/* --- Visão Geral --- */}
        <TabsContent value="overview" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Alertas Ativos */}
              {activeAlerts.length > 0 && (
                <Card className="border-orange-200 bg-orange-50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-orange-800"><AlertTriangle /> Alertas Ativos</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {activeAlerts.map(alert => (
                      <p key={alert.id} className="text-sm text-orange-700"><strong>{alert.severity}:</strong> {alert.message}</p>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Interpretação IA */}
              <InterpretationCard interpretation={interpretation} riskLevel={riskLevel} />

              {/* Detalhes da Última Sessão */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Brain /> Detalhes da Última Sessão</CardTitle>
                </CardHeader>
                <CardContent>
                  {lastSession ? (
                    <div className="space-y-4">
                      <p className="text-sm"><strong className="font-medium text-gray-700">Data:</strong> {new Date(lastSession.date).toLocaleDateString('pt-BR')}</p>
                      <p className="text-sm bg-gray-50 p-3 rounded-md border"><strong className="font-medium text-gray-700">Notas:</strong> {lastSession.notes}</p>
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div><p className="text-sm font-medium text-gray-700">Humor</p><Badge variant="outline">{lastSession.mood}/10</Badge></div>
                        <div><p className="text-sm font-medium text-gray-700">Progresso</p><Badge variant="outline">{(lastSession as any).progressRating || 'N/A'}/5</Badge></div>
                        <div><p className="text-sm font-medium text-gray-700">Aderência</p><Badge variant="outline">{(lastSession as any).adherenceRating || 'N/A'}/5</Badge></div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-4">Nenhuma sessão registrada</p>
                  )}
                </CardContent>
              </Card>
            </div>
            
            <div className="space-y-6">
              {/* Informações Chave */}
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2 text-base"><FileText /> Informações Chave</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-sm mb-2 flex items-center gap-1"><Clock className="w-4 h-4" />Próxima Consulta</h4>
                    {nextAppointment ? (
                      <p className="text-sm text-gray-600">{new Date(nextAppointment.date).toLocaleDateString('pt-BR')} às {nextAppointment.time}</p>
                    ) : (
                      <p className="text-sm text-gray-500">Nenhum agendamento futuro</p>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-2">Diagnósticos Principais</h4>
                    <div className="flex flex-wrap gap-2">
                    {(patient.treatmentPlan?.diagnosis && patient.treatmentPlan.diagnosis.length > 0) ? (
                      patient.treatmentPlan.diagnosis.map((diag, i) => <Badge key={i} variant="secondary">{diag}</Badge>)
                    ) : (<p className="text-sm text-gray-500">Nenhum</p>)}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-2 flex items-center gap-1"><Pill className="w-4 h-4" />Medicações Atuais</h4>
                    <div className="flex flex-wrap gap-2">
                    {(patient.medicalHistory?.currentMedications && patient.medicalHistory.currentMedications.length > 0) ? (
                      patient.medicalHistory.currentMedications.map((med, i) => <Badge key={i} variant="outline">{med}</Badge>)
                    ) : (<p className="text-sm text-gray-500">Nenhuma</p>)}
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Objetivos do Tratamento */}
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Target /> Objetivos do Tratamento</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {(patient.treatmentPlan?.objectives && patient.treatmentPlan.objectives.length > 0) ? (
                    patient.treatmentPlan.objectives.slice(0, 4).map((obj, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        <span>{obj.achieved ? <CheckCircle className="w-4 h-4 text-green-500 mt-0.5"/> : <Target className="w-4 h-4 text-blue-500 mt-0.5"/>}</span>
                        <p className={obj.achieved ? "text-gray-500 line-through" : "text-gray-700"}>{obj.goal}</p>
                      </div>
                    ))
                  ) : (<p className="text-sm text-gray-500 text-center py-4">Nenhum objetivo definido</p>)}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
        {/* --- FIM DA VISÃO GERAL --- */}

        {/* --- INÍCIO DA CORREÇÃO --- */}
        <TabsContent value="treatmentPlan">
          <TreatmentPlanManager
            patient={patient}
            onUpdatePatient={onUpdatePatient}
          />
        </TabsContent>
        {/* --- FIM DA CORREÇÃO --- */}
        
        <TabsContent value="history"><MedicalHistoryTab patient={patient} onUpdatePatient={onUpdatePatient} /></TabsContent>
        <TabsContent value="sessions"><SessionsTab patient={patient} onUpdatePatient={onUpdatePatient} /></TabsContent>
        <TabsContent value="assessments"><AssessmentsTab patient={patient} onUpdatePatient={onUpdatePatient} /></TabsContent>
        <TabsContent value="charts"><ChartsTab patient={patient} /></TabsContent>
        <TabsContent value="documents"><DocumentsTab patient={patient} onUpdatePatient={onUpdatePatient} /></TabsContent>
        <TabsContent value="alerts"><AlertsManager patient={patient} onUpdatePatient={onUpdatePatient} /></TabsContent>
        <TabsContent value="reports"><ReportsGenerator patient={patient} /></TabsContent>
      </Tabs>
    </div>
  );
};

export default PatientDashboard;