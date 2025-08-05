import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Users, Calendar, FileText, TrendingUp, Clock, AlertCircle, UserPlus, 
  CalendarPlus, ClipboardList, BarChart3, ChevronRight, Bell, Settings, 
  Search, Filter, MoreVertical, Activity, Target, Zap, Shield, 
  ChevronDown, Eye, Download, RefreshCw, Plus, ArrowUpRight, ArrowDownRight,
  Brain, Heart, Stethoscope, User, Menu, X
} from "lucide-react";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ComplexPatient } from '@/types/patient';
import { Appointment } from '@/types/enhanced-patient';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Helper para obter a data de hoje no formato YYYY-MM-DD
const getTodayString = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  const adjustedToday = new Date(today.getTime() - (offset*60*1000));
  return adjustedToday.toISOString().split('T')[0];
};

const PsicologoDashboard = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Estados para armazenar dados da API, loading e erros
  const [patients, setPatients] = useState<ComplexPatient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState('today');
  const [searchTerm, setSearchTerm] = useState('');

  // Efeito para buscar os dados da API quando o componente é montado
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const [patientsResponse, appointmentsResponse] = await Promise.all([
          axios.get('http://localhost:3333/api/patients'),
          axios.get('http://localhost:3333/api/appointments')
        ]);
        
        setPatients(patientsResponse.data);
        setAppointments(appointmentsResponse.data);
        
      } catch (err) {
        setError("Não foi possível carregar os dados do dashboard. Verifique a conexão com o servidor.");
        toast.error("Erro de conexão", {
          description: "Não foi possível buscar os dados da API para o dashboard."
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Hook `useMemo` para calcular as métricas apenas quando os dados da API mudam.
  const dashboardData = useMemo(() => {
    if (!patients || !appointments) {
      return {
        activePatientsCount: 0, newPatientsThisMonth: 0, appointmentsToday: [],
        presencialCount: 0, onlineCount: 0, alertsCount: 0, averageImprovementRate: 0,
        recentPatients: [], completedSessions: 0, canceledSessions: 0,
        averageSessionDuration: 0, satisfactionRate: 0
      };
    }

    const activePatientsCount = patients.filter(p => p.status === 'active').length;
    
    const newPatientsThisMonth = patients.filter(p => {
      const patientDate = new Date(p.createdAt);
      const today = new Date();
      return patientDate.getMonth() === today.getMonth() && patientDate.getFullYear() === today.getFullYear();
    }).length;

    const todayString = getTodayString();
    const appointmentsToday = appointments.filter(a => a.date.startsWith(todayString));
    
    const presencialCount = appointmentsToday.filter(a => a.modality === 'presencial').length;
    const onlineCount = appointmentsToday.filter(a => a.modality === 'online').length;

    const patientsWithActiveAlerts = patients.filter(p => p.alerts && p.alerts.some((a: any) => a.isActive));
    const alertsCount = patientsWithActiveAlerts.length;

    const averageImprovementRate = patients.length > 0
      ? Math.round(patients.reduce((acc, p) => acc + (p.improvementRate || 0), 0) / patients.length)
      : 0;

    const sortedRecentPatients = [...patients]
      .sort((a, b) => {
        const aHasAlert = a.alerts?.some((al: any) => al.isActive);
        const bHasAlert = b.alerts?.some((al: any) => al.isActive);
        if (aHasAlert && !bHasAlert) return -1;
        if (!aHasAlert && bHasAlert) return 1;
        return new Date(b.lastAppointment || b.createdAt).getTime() - new Date(a.lastAppointment || a.createdAt).getTime();
      })
      .slice(0, 5);

    // Métricas adicionais para dashboard mais complexo

    return {
      activePatientsCount,
      newPatientsThisMonth,
      appointmentsToday,
      presencialCount,
      onlineCount,
      alertsCount,
      averageImprovementRate,
      recentPatients: sortedRecentPatients,
    };
  }, [patients, appointments]);

  const quickActions = [
    {
      title: "Novo Prontuário",
      description: "Criar prontuário detalhado",
      icon: FileText,
      color: "bg-blue-600 hover:bg-blue-700",
      route: "/app/prontuarios/novo",
      priority: "high"
    },
    {
      title: "Agendar Consulta",
      description: "Nova consulta ou retorno",
      icon: CalendarPlus,
      color: "bg-emerald-600 hover:bg-emerald-700",
      route: "/app/agendamentos/novo",
      priority: "high"
    },
    {
      title: "Avaliações",
      description: "Escalas e questionários",
      icon: ClipboardList,
      color: "bg-purple-600 hover:bg-purple-700",
      route: "/app/avaliacoes",
      priority: "medium"
    },
    {
      title: "Relatórios",
      description: "Analytics e insights",
      icon: BarChart3,
      color: "bg-orange-600 hover:bg-orange-700",
      route: "/app/relatorios",
      priority: "medium"
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Mobile Header Skeleton */}
        <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-48 sm:w-64" />
            <div className="flex gap-2 sm:gap-3">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <Skeleton className="h-10 w-10 rounded-lg" />
              <Skeleton className="h-10 w-10 rounded-lg sm:hidden" />
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-6">
          {/* Breadcrumb Skeleton */}
          <Skeleton className="h-5 w-32 sm:w-48" />
          
          {/* Responsive Grid Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 sm:h-36" />
            ))}
          </div>
          
          {/* Secondary Metrics Skeleton */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-20 sm:h-24" />
            ))}
          </div>

          {/* Main Content Skeleton */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <Skeleton className="h-80 sm:h-96" />
            </div>
            <div className="xl:col-span-1">
              <Skeleton className="h-80 sm:h-96" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 sm:p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Erro de Conexão</h2>
          <p className="text-gray-600 mb-6 text-sm sm:text-base">{error}</p>
          <Button 
            onClick={() => window.location.reload()} 
            className="w-full"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Tentar Novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Navigation - Responsivo */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <Button
                variant="ghost"
                size="sm"
                className="xl:hidden"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
              
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-lg sm:text-xl font-semibold text-gray-900">Dashboard Clínico</h1>
                  <p className="text-xs sm:text-sm text-gray-500">Gestão Psicológica Integrada</p>
                </div>
                <div className="sm:hidden">
                  <h1 className="text-lg font-semibold text-gray-900">Dashboard</h1>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 sm:space-x-4">
              <div className="relative hidden sm:block">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input 
                  placeholder="Buscar..." 
                  className="pl-10 w-48 lg:w-80"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="ghost" size="sm" className="sm:hidden">
                <Search className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="sm">
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
              <Button variant="ghost" size="sm">
                <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="px-4 sm:px-6 py-3 bg-white border-b border-gray-100">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <span>Início</span>
          <ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 font-medium">Dashboard</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 sm:p-6">
        <div className={`grid gap-6 transition-all duration-300 ${sidebarOpen ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}`}>
          {/* Main Dashboard Area */}
          <div className={`space-y-6 ${sidebarOpen ? 'xl:col-span-3' : 'xl:col-span-2'}`}>
            {/* Key Metrics - Grid Responsivo Melhorado */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <Card className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Pacientes Ativos</p>
                      <p className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{dashboardData.activePatientsCount}</p>
                      <div className="flex items-center">
                        <ArrowUpRight className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 mr-1" />
                        <span className="text-xs sm:text-sm text-green-600 font-medium">+{dashboardData.newPatientsThisMonth}</span>
                        <span className="text-xs sm:text-sm text-gray-500 ml-1">este mês</span>
                      </div>
                    </div>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Users className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Consultas Hoje</p>
                      <p className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{dashboardData.appointmentsToday.length}</p>
                      <div className="flex flex-wrap gap-1 sm:gap-2">
                        <Badge variant="default" className="text-xs px-2 py-0.5 bg-emerald-500 hover:bg-emerald-600">
                          {dashboardData.presencialCount} Presencial
                        </Badge>
                        <Badge variant="outline" className="text-xs px-2 py-0.5">
                          {dashboardData.onlineCount} Online
                        </Badge>
                      </div>
                    </div>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Taxa de Melhoria</p>
                      <p className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{dashboardData.averageImprovementRate}%</p>
                      <div className="flex items-center">
                        <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 mr-1" />
                        <span className="text-xs sm:text-sm text-green-600 font-medium">Evolução positiva</span>
                      </div>
                    </div>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Target className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Alertas Ativos</p>
                      <p className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{dashboardData.alertsCount}</p>
                      <div className="flex items-center">
                        {dashboardData.alertsCount > 0 ? (
                          <>
                            <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 text-orange-500 mr-1" />
                            <span className="text-xs sm:text-sm text-orange-600 font-medium">Requer atenção</span>
                          </>
                        ) : (
                          <>
                            <Shield className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 mr-1" />
                            <span className="text-xs sm:text-sm text-green-600 font-medium">Tudo em ordem</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            

            {/* Schedule & Appointments */}
           {/* Schedule & Appointments - SEÇÃO MELHORADA */}
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="border-b border-gray-100 pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg sm:text-xl">Agenda do Dia</CardTitle>
                  <CardDescription className="text-sm">Consultas programadas para hoje</CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Select value={timeFilter} onValueChange={setTimeFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="today">Hoje</SelectItem>
                      <SelectItem value="week">Esta Semana</SelectItem>
                      <SelectItem value="month">Este Mês</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="sm">
                    <Filter className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {dashboardData.appointmentsToday.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {dashboardData.appointmentsToday
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map((appointment) => (
                      <div key={appointment.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 flex-1 min-w-0">
                            <div className="flex flex-col items-center justify-center w-12 text-center flex-shrink-0">
                              <span className="font-bold text-lg text-blue-600">{appointment.time.split(':')[0]}</span>
                              <span className="text-sm text-gray-500">:{appointment.time.split(':')[1]}</span>
                            </div>
                            <div className="border-l pl-4 flex-1 min-w-0">
                              <p className="font-semibold text-gray-800 truncate">
                                {appointment.patient?.name || 'Paciente'}
                              </p>
                              <p className="text-sm text-gray-500 truncate capitalize">
                                {appointment.title} ({appointment.modality})
                              </p>
                            </div>
                          </div>
                          {/* BOTÃO MELHORADO AQUI */}
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => navigate(`/app/prontuarios/${appointment.patientId}`)}
                            className="ml-4 flex-shrink-0"
                          >
                            <FileText className="w-4 h-4 mr-2" />
                            Prontuário
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="p-8 sm:p-12 text-center">
                  <Calendar className="w-10 h-10 sm:w-12 sm:h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">Nenhuma consulta hoje</h3>
                  <p className="text-sm text-gray-500 mb-4">Aproveite para revisar prontuários ou planejar a semana.</p>
                  <Button onClick={() => navigate('/app/agendamentos/novo')}>
                    <Plus className="w-4 h-4 mr-2" />
                    Agendar Consulta
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
          </div>

          {/* Sidebar */}
          <div className={`space-y-6 ${sidebarOpen ? 'xl:col-span-1' : 'xl:col-span-1'} ${sidebarOpen ? 'block' : 'hidden xl:block'}`}>
            {/* Quick Actions */}
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="border-b border-gray-100 pb-4">
                <CardTitle className="text-lg">Ações Rápidas</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-3">
                  {quickActions.map((action, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className={`w-full justify-start h-auto p-3 border-gray-200 hover:border-gray-300 ${action.color} hover:text-white text-left`}
                      onClick={() => navigate(action.route)}
                    >
                      <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                        <action.icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{action.title}</p>
                        <p className="text-xs opacity-75 truncate">{action.description}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 ml-2 flex-shrink-0" />
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Patients */}
            <Card className="border-0 shadow-sm bg-white">
              <CardHeader className="border-b border-gray-100 pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Pacientes Prioritários</CardTitle>
                  <Button variant="ghost" size="sm">
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {dashboardData.recentPatients.length > 0 ? (
                  <div className="divide-y divide-gray-100">
                    {dashboardData.recentPatients.slice(0, 4).map((patient) => (
                      <div key={patient.id} className="p-4 hover:bg-gray-50 transition-colors cursor-pointer">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3 flex-1 min-w-0">
                            <div className="relative flex-shrink-0">
                              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                                <User className="w-4 h-4 text-gray-600" />
                              </div>
                              {patient.alerts?.some((a: any) => a.isActive) && (
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 text-sm truncate">{patient.name}</p>
                              <p className="text-xs text-gray-500 truncate">
                                {new Date(patient.lastAppointment || patient.createdAt).toLocaleDateString('pt-BR')}
                              </p>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="flex items-center space-x-1">
                              <Heart className="w-3 h-3 text-red-500" />
                              <span className="text-xs font-medium text-gray-600">
                                {patient.averageMood?.toFixed(1) || 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <Users className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Nenhum paciente encontrado</p>
                  </div>
                )}
                <div className="p-4 border-t border-gray-100">
                  <Button variant="outline" className="w-full text-sm" onClick={() => navigate('/app/pacientes')}>
                    Ver Todos os Pacientes
                  </Button>
                </div>
              </CardContent>
            </Card>

           
          </div>
        </div>
      </div>
    </div>
  );
};

export default PsicologoDashboard;
