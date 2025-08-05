import React, { useState, useMemo, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Plus, 
  Calendar as CalendarIcon, 
  List, 
  BarChart3, 
  Download,
  Clock,
  User,
  Phone,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  History,
  UserCheck,
  Building2
} from "lucide-react";
import axios from 'axios';

// Components
import CalendarView from '@/components/scheduling/CalendarView';
import ListView from '@/components/scheduling/ListView';
import SchedulingFilters from '@/components/scheduling/SchedulingFilters';
import NewAppointmentDialog from '@/components/scheduling/NewAppointmentDialog';
import { ComplexPatient } from '@/types/patient';

// Interfaces existentes
interface AppointmentFromAPI {
  id: string;
  title: string;
  patient: ComplexPatient;
  professional: string;
  date: string;
  time: string;
  duration: number;
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  modality: 'presencial' | 'online' | 'hibrido';
  notes?: string;
}

interface AppointmentForUI {
  id: string;
  title: string;
  patient: string;
  professional: string;
  date: string;
  time: string;
  duration: number;
  type: string;
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  modality: 'presencial' | 'online' | 'hibrido';
  notes?: string;
  phone?: string;
}

interface ConsultationRequest {
  id: string;
  serverId: string;
  serverName: string;
  serverDepartment: string;
  serverPhone: string;
  requestedDate: string;
  requestedTime: string;
  preferredModality: 'presencial' | 'online' | 'hibrido';
  justification: string;
  isReturn: boolean;
  hasConsultationHistory: boolean;
  lastConsultationDate?: string;
  urgencyLevel: 'baixa' | 'media' | 'alta';
  requestDate: string;
  status: 'pending' | 'accepted' | 'rejected';
}

interface FilterState {
  search: string;
  professional: string;
  status: string;
  type: string;
  modality: string;
  dateRange: string;
}

const Agendamentos = () => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('calendar');
  
  const [appointments, setAppointments] = useState<AppointmentFromAPI[]>([]);
  const [consultationRequests, setConsultationRequests] = useState<ConsultationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [filters, setFilters] = useState<FilterState>({
    search: '', professional: '', status: '',
    type: '', modality: '', dateRange: ''
  });

  // Dados simulados para solicitações de consulta
  const generateMockRequests = (): ConsultationRequest[] => [
    {
      id: '1',
      serverId: 'SRV001',
      serverName: 'João Silva Santos',
      serverDepartment: 'Tecnologia da Informação',
      serverPhone: '(11) 99999-1234',
      requestedDate: '2024-08-15',
      requestedTime: '14:00',
      preferredModality: 'presencial',
      justification: 'Sentindo ansiedade e estresse relacionado ao trabalho. Dificuldades para dormir e concentração.',
      isReturn: false,
      hasConsultationHistory: true,
      lastConsultationDate: '2024-06-20',
      urgencyLevel: 'media',
      requestDate: '2024-08-05',
      status: 'pending'
    },
    {
      id: '2',
      serverId: 'SRV002',
      serverName: 'Maria Oliveira Costa',
      serverDepartment: 'Recursos Humanos',
      serverPhone: '(11) 98888-5678',
      requestedDate: '2024-08-12',
      requestedTime: '09:30',
      preferredModality: 'online',
      justification: 'Consulta de retorno para acompanhamento do tratamento de depressão. Necessito ajustar medicação.',
      isReturn: true,
      hasConsultationHistory: true,
      lastConsultationDate: '2024-07-15',
      urgencyLevel: 'alta',
      requestDate: '2024-08-04',
      status: 'pending'
    },
    {
      id: '3',
      serverId: 'SRV003',
      serverName: 'Carlos Roberto Lima',
      serverDepartment: 'Financeiro',
      serverPhone: '(11) 97777-9012',
      requestedDate: '2024-08-20',
      requestedTime: '16:00',
      preferredModality: 'hibrido',
      justification: 'Primeira consulta psicológica. Problemas familiares estão afetando o desempenho no trabalho.',
      isReturn: false,
      hasConsultationHistory: false,
      urgencyLevel: 'baixa',
      requestDate: '2024-08-06',
      status: 'pending'
    }
  ];

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get('http://localhost:8080/api/appointments');
        setAppointments(response.data);
        setConsultationRequests(generateMockRequests());
      } catch (error) {
        console.error("Erro ao buscar agendamentos:", error);
        setConsultationRequests(generateMockRequests());
      } finally {
        setIsLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const filteredAppointmentsForUI = useMemo(() => {
    const filteredFromApi = appointments.filter(appointment => {
      const patientName = appointment.patient?.name || '';
      const matchesSearch = !filters.search || 
        patientName.toLowerCase().includes(filters.search.toLowerCase()) ||
        appointment.professional.toLowerCase().includes(filters.search.toLowerCase());
      
      const matchesProfessional = !filters.professional || filters.professional === 'all' || appointment.professional === filters.professional;
      return matchesSearch && matchesProfessional;
    });

    return filteredFromApi.map((apt): AppointmentForUI => ({
      id: apt.id,
      title: apt.title,
      patient: apt.patient?.name || 'Paciente não encontrado',
      professional: apt.professional,
      date: apt.date.split('T')[0],
      time: apt.time,
      duration: apt.duration,
      type: apt.title,
      status: apt.status,
      modality: apt.modality,
      notes: apt.notes,
      phone: apt.patient?.phone
    }));
  }, [appointments, filters]);

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };
  
  const handleClearFilters = () => {
    setFilters({
      search: '', professional: '', status: '',
      type: '', modality: '', dateRange: ''
    });
  };

  const handleNewAppointment = (newAppointmentFromApi: AppointmentFromAPI) => {
    setAppointments(prev => [...prev, newAppointmentFromApi]);
  };

  const handleAppointmentAction = (action: string, appointmentId: string) => {
    console.log(`Ação: ${action} para agendamento: ${appointmentId}`);
  };

  const handleRequestAction = (action: 'accept' | 'reject', requestId: string) => {
    setConsultationRequests(prev => 
      prev.map(req => 
        req.id === requestId 
          ? { ...req, status: action === 'accept' ? 'accepted' : 'rejected' }
          : req
      )
    );
  };

  const getUrgencyBadge = (level: string) => {
    switch (level) {
      case 'alta': 
        return <Badge variant="destructive" className="font-medium">ALTA</Badge>;
      case 'media': 
        return <Badge className="bg-amber-100 text-amber-800 border-amber-300 font-medium">MÉDIA</Badge>;
      case 'baixa': 
        return <Badge className="bg-green-100 text-green-800 border-green-300 font-medium">BAIXA</Badge>;
      default: 
        return <Badge variant="outline" className="font-medium">N/A</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-300">Pendente</Badge>;
      case 'accepted':
        return <Badge className="bg-green-100 text-green-800 border-green-300">Aceita</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejeitada</Badge>;
      default:
        return <Badge variant="outline">Desconhecido</Badge>;
    }
  };

  const pendingRequests = consultationRequests.filter(req => req.status === 'pending');
  const stats = { 
    total: filteredAppointmentsForUI.length, 
    confirmed: filteredAppointmentsForUI.filter(apt => apt.status === 'confirmed').length,
    today: filteredAppointmentsForUI.filter(apt => apt.date === new Date().toISOString().split('T')[0]).length,
    online: filteredAppointmentsForUI.filter(apt => apt.modality === 'online').length,
    pendingRequests: pendingRequests.length
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96 p-8">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-lg font-medium text-gray-700">Carregando agendamentos...</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Agendamentos</h1>
            <p className="text-gray-600 mt-1">Gerencie consultas e solicitações de atendimento</p>
          </div>
          
          <div className="flex gap-3">
            <Button variant="outline" className="border-gray-300">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            <Button onClick={() => setIsDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Novo Agendamento
            </Button>
          </div>
        </div>

        {/* Cards de estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <CalendarIcon className="w-8 h-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Confirmados</p>
                  <p className="text-2xl font-bold text-green-600">{stats.confirmed}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Hoje</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.today}</p>
                </div>
                <Clock className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Online</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.online}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-200 bg-amber-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-amber-700">Solicitações</p>
                  <p className="text-2xl font-bold text-amber-800">{stats.pendingRequests}</p>
                </div>
                <UserCheck className="w-8 h-8 text-amber-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filtros */}
        <Card>
          <CardContent className="p-6">
            <SchedulingFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
            />
          </CardContent>
        </Card>

        {/* Tabs principais */}
        <Card>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <CardHeader className="border-b bg-gray-50">
              <TabsList className="grid w-full grid-cols-3 lg:w-[500px] bg-white">
                <TabsTrigger value="calendar" className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4" />
                  Calendário
                </TabsTrigger>
                <TabsTrigger value="list" className="flex items-center gap-2">
                  <List className="w-4 h-4" />
                  Lista
                </TabsTrigger>
                <TabsTrigger value="requests" className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4" />
                  Solicitações
                  {pendingRequests.length > 0 && (
                    <Badge className="ml-1 bg-amber-500 text-white text-xs px-1.5 py-0.5">
                      {pendingRequests.length}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>
            </CardHeader>
            
            <TabsContent value="calendar" className="p-6 mt-0">
              <CalendarView
                appointments={filteredAppointmentsForUI}
                selectedDate={selectedDate}
                onDateSelect={setSelectedDate}
              />
            </TabsContent>
            
            <TabsContent value="list" className="p-6 mt-0">
              <ListView
                appointments={filteredAppointmentsForUI}
                onAction={handleAppointmentAction}
              />
            </TabsContent>
            
            {/* Aba de solicitações */}
            <TabsContent value="requests" className="p-6 mt-0">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">Solicitações de Consulta</h3>
                    <p className="text-gray-600 mt-1">Servidores aguardando aprovação para atendimento</p>
                  </div>
                  <Badge variant="outline" className="px-3 py-1">
                    {pendingRequests.length} pendentes
                  </Badge>
                </div>

                <ScrollArea className="h-[600px]">
                  <div className="space-y-4">
                    {consultationRequests.map((request) => (
                      <Card key={request.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-6">
                          <div className="flex flex-col lg:flex-row gap-6">
                            {/* Informações principais */}
                            <div className="flex-1 space-y-4">
                              {/* Header do servidor */}
                              <div className="flex items-start justify-between">
                                <div className="flex items-start gap-4">
                                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <User className="w-6 h-6 text-blue-600" />
                                  </div>
                                  <div>
                                    <h4 className="text-lg font-semibold text-gray-900">{request.serverName}</h4>
                                    <div className="flex items-center gap-2 text-gray-600 mt-1">
                                      <Building2 className="w-4 h-4" />
                                      <span>{request.serverDepartment}</span>
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1">ID: {request.serverId}</p>
                                  </div>
                                </div>
                                {getStatusBadge(request.status)}
                              </div>

                              {/* Badges informativos */}
                              <div className="flex flex-wrap gap-2">
                                {getUrgencyBadge(request.urgencyLevel)}
                                {request.isReturn && (
                                  <Badge variant="outline" className="border-blue-300 text-blue-700">
                                    <History className="w-3 h-3 mr-1" />
                                    Retorno
                                  </Badge>
                                )}
                                {!request.hasConsultationHistory && (
                                  <Badge variant="outline" className="border-green-300 text-green-700">
                                    Primeira consulta
                                  </Badge>
                                )}
                              </div>

                              {/* Grid de informações */}
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-gray-50 rounded-lg p-4">
                                <div>
                                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                                    <CalendarIcon className="w-4 h-4" />
                                    <span>Data/Hora</span>
                                  </div>
                                  <p className="font-semibold text-gray-900">
                                    {new Date(request.requestedDate).toLocaleDateString('pt-BR')}
                                  </p>
                                  <p className="text-gray-700">{request.requestedTime}</p>
                                </div>

                                <div>
                                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                                    <Phone className="w-4 h-4" />
                                    <span>Contato</span>
                                  </div>
                                  <p className="font-semibold text-gray-900">{request.serverPhone}</p>
                                </div>

                                <div>
                                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                                    <BarChart3 className="w-4 h-4" />
                                    <span>Modalidade</span>
                                  </div>
                                  <p className="font-semibold text-gray-900 capitalize">{request.preferredModality}</p>
                                </div>

                                {request.hasConsultationHistory && request.lastConsultationDate && (
                                  <div className="md:col-span-2 lg:col-span-3">
                                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                                      <History className="w-4 h-4" />
                                      <span>Última consulta</span>
                                    </div>
                                    <p className="font-semibold text-gray-900">
                                      {new Date(request.lastConsultationDate).toLocaleDateString('pt-BR')}
                                    </p>
                                  </div>
                                )}
                              </div>

                              {/* Justificativa */}
                              <div>
                                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                                  <FileText className="w-4 h-4" />
                                  <span>Justificativa</span>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-4">
                                  <p className="text-gray-800 leading-relaxed">{request.justification}</p>
                                </div>
                              </div>

                              <div className="text-xs text-gray-500 pt-2 border-t">
                                Solicitação enviada em {new Date(request.requestDate).toLocaleDateString('pt-BR')} às {new Date(request.requestDate).toLocaleTimeString('pt-BR')}
                              </div>
                            </div>

                            {/* Botões de ação */}
                            {request.status === 'pending' && (
                              <div className="flex lg:flex-col gap-3 lg:w-48">
                                <Button
                                  onClick={() => handleRequestAction('accept', request.id)}
                                  className="bg-green-600 hover:bg-green-700 flex-1 lg:flex-none"
                                >
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Aceitar
                                </Button>
                                <Button
                                  onClick={() => handleRequestAction('reject', request.id)}
                                  variant="destructive"
                                  className="flex-1 lg:flex-none"
                                >
                                  <XCircle className="w-4 h-4 mr-2" />
                                  Recusar
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}

                    {consultationRequests.length === 0 && (
                      <Card>
                        <CardContent className="p-12 text-center">
                          <UserCheck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma solicitação encontrada</h3>
                          <p className="text-gray-600">Não há solicitações de consulta no momento.</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        <NewAppointmentDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onSubmit={handleNewAppointment}
        />
      </div>
    </div>
  );
};

export default Agendamentos;
