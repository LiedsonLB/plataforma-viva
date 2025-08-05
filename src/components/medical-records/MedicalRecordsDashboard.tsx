import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  FileText, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  Search,
  Filter,
  Plus,
  Calendar,
  Clock,
  Heart,
  Bell,
  ArrowLeft
} from "lucide-react";
import { usePatientStore } from '@/store/patientStore';
import PatientDashboard from './PatientDashboard';
import { ComprehensivePatient, EnhancedTherapySession } from '@/types/enhanced-patient';
import { ComplexPatient, TherapySession } from '@/types/patient';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { LoadingPage } from '@/components/LoadingStates';

const convertToComprehensive = (complexPatient: ComplexPatient): ComprehensivePatient => {
  const enhancedSessions: EnhancedTherapySession[] = (complexPatient.sessions || []).map((session: TherapySession) => ({
    ...session,
    objectives: [],
    techniques: [],
    homeworkTasks: session.homework ? [{ description: session.homework, completed: false }] : [],
    nextSessionPlan: '',
    progressNotes: '',
    clinicalObservations: '',
    medications: {
      discussed: false,
      changes: [],
      adherence: 0
    }
  }));

  return {
    ...complexPatient,
    medicalHistory: {
      allergies: (complexPatient.medicalHistory as any)?.allergiesJson || [],
      currentMedications: (complexPatient.medicalHistory as any)?.medicationsJson || [],
      chronicConditions: (complexPatient.medicalHistory as any)?.chronicJson || [],
      surgeries: (complexPatient.medicalHistory as any)?.surgeriesJson || [],
      medicalExams: [], medications: [], detailedSurgeries: [], familyHistory: [], hospitalizations: [], vaccinationHistory: []
    },
    psychologicalProfile: {
      personalityTraits: [], copingStrategies: [], stressors: [],
      supportNetwork: { family: 3, friends: 2, professional: 4, community: 2 },
      riskFactors: { suicide: 'low', selfHarm: 'low', substance: 'low', violence: 'low' },
      resilenceFactors: []
    },
    sessions: enhancedSessions,
    // --- CORREÇÃO APLICADA AQUI ---
    appointments: complexPatient.appointments || [],
    assessments: complexPatient.assessments || [],
    treatmentPlan: complexPatient.treatmentPlan,
    scaleApplications: [],
    clinicalNotes: [],
    alerts: [],
    socialHistory: {
      education: complexPatient.education || '',
      occupation: complexPatient.occupation || '',
      maritalStatus: complexPatient.maritalStatus || '',
      children: 0,
      livingArrangement: '',
      socioeconomicStatus: complexPatient.income || ''
    }
  };
};

// ... (o resto do arquivo MedicalRecordsDashboard.tsx permanece o mesmo)
const MedicalRecordsDashboard = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();

  const { setSelectedPatient } = usePatientStore();
  const [patients, setPatients] = useState<ComplexPatient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewingPatient, setViewingPatient] = useState<ComprehensivePatient | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError(null);
      if (patientId) {
        try {
          const response = await axios.get(`http://localhost:3333/api/patients/${patientId}`);
          const comprehensivePatient = convertToComprehensive(response.data);
          setViewingPatient(comprehensivePatient);
          setSelectedPatient(comprehensivePatient);
        } catch (err) {
          setError("Não foi possível carregar o prontuário do paciente.");
          toast.error("Paciente não encontrado.");
        }
      } else {
        try {
          const response = await axios.get('http://localhost:3333/api/patients');
          setPatients(response.data);
        } catch (err) {
          setError("Não foi possível carregar a lista de pacientes.");
          toast.error("Erro ao carregar lista de pacientes.");
        }
      }
      setIsLoading(false);
    };

    loadData();
  }, [patientId, setSelectedPatient]);

  const handleUpdatePatient = (updatedPatient: ComprehensivePatient) => {
    setViewingPatient(updatedPatient);
    setSelectedPatient(updatedPatient);
  };

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) || patient.cpf.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || patient.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || patient.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const totalPatients = patients.length;
  const activePatients = patients.filter(p => p.status === 'active').length;
  const highPriorityPatients = patients.filter(p => p.priority === 'high' || p.priority === 'urgent').length;
  const averageMood = patients.length > 0 ? patients.reduce((acc, p) => acc + (p.averageMood || 0), 0) / patients.length : 0;

  if (isLoading) {
    return <LoadingPage message={patientId ? "Carregando prontuário..." : "Carregando painel..."} />;
  }
  
  if (error) {
     return <div className="p-6 text-center text-red-600 text-xl">{error}</div>;
  }

  if (patientId && viewingPatient) {
    return (
      <div className="p-6">
        <Button 
          variant="outline" 
          onClick={() => navigate('/app/prontuarios')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar para o Painel
        </Button>
        <PatientDashboard 
          patient={viewingPatient} 
          onUpdatePatient={handleUpdatePatient}
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Painel de Prontuários</h1>
          <p className="text-gray-600">Visão geral e acesso aos prontuários dos pacientes</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => navigate('/app/pacientes/novo')}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Paciente
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-gray-600">Total de Pacientes</p><p className="text-3xl font-bold text-gray-900">{totalPatients}</p></div><Users className="w-8 h-8 text-blue-600" /></div></CardContent></Card>
        <Card><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-gray-600">Pacientes Ativos</p><p className="text-3xl font-bold text-green-600">{activePatients}</p></div><TrendingUp className="w-8 h-8 text-green-600" /></div></CardContent></Card>
        <Card><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-gray-600">Alta Prioridade</p><p className="text-3xl font-bold text-red-600">{highPriorityPatients}</p></div><AlertTriangle className="w-8 h-8 text-red-600" /></div></CardContent></Card>
        <Card><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-gray-600">Humor Médio</p><p className="text-3xl font-bold text-purple-600">{averageMood.toFixed(1)}/10</p></div><Heart className="w-8 h-8 text-purple-600" /></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Filter className="w-5 h-5" />Filtros de Busca</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" /><Input placeholder="Buscar por nome ou CPF..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10"/></div>
            <Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger><SelectContent><SelectItem value="all">Todos os Status</SelectItem><SelectItem value="active">Ativo</SelectItem><SelectItem value="inactive">Inativo</SelectItem></SelectContent></Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}><SelectTrigger><SelectValue placeholder="Prioridade" /></SelectTrigger><SelectContent><SelectItem value="all">Todas as Prioridades</SelectItem><SelectItem value="low">Baixa</SelectItem><SelectItem value="medium">Média</SelectItem><SelectItem value="high">Alta</SelectItem><SelectItem value="urgent">Urgente</SelectItem></SelectContent></Select>
            <Button variant="outline" onClick={() => { setSearchTerm(''); setStatusFilter('all'); setPriorityFilter('all'); }}>Limpar Filtros</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="w-5 h-5" />Prontuários ({filteredPatients.length})</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredPatients.map((patient) => (
              <div key={patient.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors" onClick={() => navigate(`/app/prontuarios/${patient.id}`)}>
                <div className="flex justify-between items-start">
                  <div className="flex-1"><div className="flex items-center gap-3 mb-2"><h3 className="font-medium text-gray-900">{patient.name}</h3><Badge variant={patient.status === 'active' ? 'default' : 'secondary'} className="capitalize">{patient.status}</Badge><Badge variant={patient.priority === 'urgent' ? 'destructive' : 'outline'} className="capitalize">{patient.priority}</Badge></div><div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600"><div><span className="font-medium">CPF:</span> {patient.cpf}</div><div><span className="font-medium">Idade:</span> {patient.age} anos</div><div className="flex items-center gap-1"><Calendar className="w-4 h-4" /><span>{patient.totalSessions} sessões</span></div><div className="flex items-center gap-1"><Heart className="w-4 h-4" /><span>Humor: {patient.averageMood}/10</span></div></div></div>
                  <Button variant="outline" size="sm">Ver Prontuário</Button>
                </div>
              </div>
            ))}
            {filteredPatients.length === 0 && (<div className="text-center py-8 text-gray-500"><FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" /><p>Nenhum prontuário encontrado com os filtros aplicados</p></div>)}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MedicalRecordsDashboard;