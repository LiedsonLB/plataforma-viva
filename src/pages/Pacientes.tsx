import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { 
  Search, 
  Plus, 
  Heart, 
  TrendingUp,
  TrendingDown,
  FileText,
  Brain,
  Mail,
  Phone,
  Save,
  Edit,
  CalendarPlus
} from "lucide-react";
import axios from 'axios';
import { ComplexPatient } from '@/types/patient';
import { SkeletonCard } from '@/components/LoadingStates';

const Pacientes = () => {
  const navigate = useNavigate();

  const [pacientes, setPacientes] = useState<ComplexPatient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPaciente, setSelectedPaciente] = useState<ComplexPatient | null>(null);
  const [filterStatus, setFilterStatus] = useState("todos");

  const [isEditing, setIsEditing] = useState(false);
  const [editablePatient, setEditablePatient] = useState<ComplexPatient | null>(null);

  useEffect(() => {
    const fetchPacientes = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await axios.get('http://localhost:3333/api/patients');
        setPacientes(response.data);
      } catch (err) {
        console.error("Erro ao buscar pacientes da API:", err);
        setError("Não foi possível carregar os pacientes. Verifique se o servidor está rodando.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPacientes();
  }, []);

  const filteredPacientes = pacientes.filter(paciente => {
    const matchesSearch = paciente.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (paciente.email && paciente.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (paciente.cpf && paciente.cpf.includes(searchTerm));
    const matchesStatus = filterStatus === "todos" || paciente.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status?: string) => {
    const colors: { [key: string]: string } = {
      'active': 'bg-green-100 text-green-800 border-green-200',
      'inactive': 'bg-gray-100 text-gray-800 border-gray-200',
    };
    return status ? colors[status] : 'bg-gray-100 text-gray-800 border-gray-200';
  };
  
  const getPrioridadeColor = (prioridade?: string) => {
    const colors: { [key: string]: string } = {
      'urgent': 'bg-red-500',
      'high': 'bg-orange-500',
      'medium': 'bg-yellow-500',
      'low': 'bg-green-500'
    };
    return prioridade ? colors[prioridade] : 'bg-gray-500';
  };
  
  const getHumorColor = (humor: number = 0) => {
    if (humor <= 3) return 'text-red-600';
    if (humor <= 6) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getRiskLevelColor = (level?: string) => {
    const colors: { [key: string]: string } = {
      'low': 'bg-green-100 text-green-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'high': 'bg-orange-100 text-orange-800',
      'critical': 'bg-red-100 text-red-800'
    };
    return level ? colors[level] : 'bg-gray-100 text-gray-800';
  };

  const handleSelectPatient = (paciente: ComplexPatient) => {
    setSelectedPaciente(paciente);
    setEditablePatient({ ...paciente });
    setIsEditing(false);
  };

  const handleUpdatePatient = async () => {
    if (!editablePatient) return;
    try {
      const response = await axios.put(`http://localhost:3333/api/patients/${editablePatient.id}`, editablePatient);
      
      setPacientes(pacientes.map(p => p.id === editablePatient.id ? response.data : p));
      
      setIsEditing(false);
      setSelectedPaciente(response.data);
      toast.success("Paciente atualizado com sucesso!");

    } catch (err) {
      console.error("Erro ao atualizar paciente:", err);
      toast.error("Não foi possível atualizar o paciente.");
    }
  };
  
  const handleScheduleAppointment = () => {
    if (!selectedPaciente) return;
    navigate('/app/agendamentos/novo', {
      state: {
        pacienteId: selectedPaciente.id,
        pacienteNome: selectedPaciente.name,
      }
    });
  };

  const handleInputChange = (field: keyof ComplexPatient, value: any) => {
    if (editablePatient) {
        // Para campos aninhados como 'age', precisamos garantir que o valor seja um número
        const finalValue = field === 'age' ? parseInt(value, 10) || 0 : value;
        setEditablePatient({ ...editablePatient, [field]: finalValue });
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => <SkeletonCard key={index} />)}
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-10 bg-red-50 rounded-lg">
          <p className="text-xl font-medium text-red-600">{error}</p>
        </div>
      );
    }
    
    if (filteredPacientes.length === 0) {
        return (
            <div className="text-center py-10 bg-gray-50 rounded-lg">
              <p className="text-xl font-medium text-gray-700">Nenhum paciente encontrado.</p>
              <p className="text-gray-500">Tente ajustar seus filtros ou adicione um novo paciente.</p>
            </div>
          );
    }

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPacientes.map((paciente) => {
          const averageMood = paciente.averageMood ?? 0;
          const improvementRate = paciente.improvementRate ?? 0;
          const totalSessions = paciente.totalSessions ?? 0;
          
          return (
            <Card
              key={paciente.id}
              className="cursor-pointer hover:shadow-lg transition-shadow bg-white border-gray-200"
              onClick={() => handleSelectPatient(paciente)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar>
                      <AvatarImage src={paciente.avatar} />
                      <AvatarFallback className="bg-gray-100 text-gray-700">
                        {paciente.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full ${getPrioridadeColor(paciente.priority)} border-2 border-white`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate text-gray-900">{paciente.name}</h3>
                    <p className="text-sm text-gray-600">{paciente.occupation || "Não informado"}</p>
                  </div>
                  <Badge className={`${getStatusColor(paciente.status)} border`}>
                    {paciente.status || 'desconhecido'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Humor Médio</span>
                  <div className="flex items-center gap-2">
                    <Heart className={`w-4 h-4 ${getHumorColor(averageMood)}`} />
                    <span className={`font-medium ${getHumorColor(averageMood)}`}>
                      {averageMood.toFixed(1)}/10
                    </span>
                    {improvementRate > 0 ? (
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Taxa de Melhora</span>
                    <span className="text-gray-900">{improvementRate}%</span>
                  </div>
                  <Progress value={improvementRate} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <FileText className="w-4 h-4" />
                    <span>{totalSessions} sessões realizadas</span>
                  </div>
                </div>
              </CardContent>
            </Card>
        )})}
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sistema Avançado de Pacientes</h1>
          <p className="text-gray-600">Gestão completa e profissional dos seus pacientes</p>
        </div>
        <Button onClick={() => navigate('/app/pacientes/novo')}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Paciente
        </Button>
      </div>

      <Card className="bg-white border-gray-200">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por nome, email ou CPF..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white border-gray-300"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48 bg-white border-gray-300">
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent className="bg-white border-gray-200 z-50">
                <SelectItem value="todos">Todos os Status</SelectItem>
                <SelectItem value="active">Ativos</SelectItem>
                <SelectItem value="inactive">Inativos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="h-[60vh]">
        <ScrollArea className="h-full w-full pr-4">
          {renderContent()}
        </ScrollArea>
      </div>
      
      {selectedPaciente && editablePatient && (
        <Dialog open={!!selectedPaciente} onOpenChange={() => setSelectedPaciente(null)}>
            <DialogContent className="sm:max-w-[800px] bg-gray-50 p-0">
                <DialogHeader className="p-6 bg-white rounded-t-lg">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <Avatar className="w-16 h-16">
                                <AvatarImage src={editablePatient.avatar} />
                                <AvatarFallback className="text-xl">
                                    {editablePatient.name.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <DialogTitle className="text-2xl font-bold text-gray-900">{editablePatient.name}</DialogTitle>
                                <DialogDescription className="text-gray-600">
                                    {editablePatient.occupation || 'Profissão não informada'} • {editablePatient.age || 'Idade não informada'} anos
                                </DialogDescription>
                            </div>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setIsEditing(!isEditing)}>
                            <Edit className="w-4 h-4 mr-2" />
                            {isEditing ? 'Cancelar Edição' : 'Editar Paciente'}
                        </Button>
                    </div>
                </DialogHeader>

                <div className="p-6 max-h-[60vh] overflow-y-auto">
                    <Tabs defaultValue="dados">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="dados">Dados Pessoais</TabsTrigger>
                            <TabsTrigger value="historico">Histórico Médico</TabsTrigger>
                        </TabsList>

                        <TabsContent value="dados" className="mt-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div className="space-y-1">
                                <Label htmlFor="nome">Nome Completo</Label>
                                <Input id="nome" value={editablePatient.name} onChange={(e) => handleInputChange('name', e.target.value)} disabled={!isEditing} />
                                </div>
                                <div className="space-y-1">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" value={editablePatient.email || ''} onChange={(e) => handleInputChange('email', e.target.value)} disabled={!isEditing} />
                                </div>
                                <div className="space-y-1">
                                <Label htmlFor="phone">Telefone</Label>
                                <Input id="phone" value={editablePatient.phone || ''} onChange={(e) => handleInputChange('phone', e.target.value)} disabled={!isEditing} />
                                </div>
                                <div className="space-y-1">
                                <Label htmlFor="cpf">CPF</Label>
                                <Input id="cpf" value={editablePatient.cpf} onChange={(e) => handleInputChange('cpf', e.target.value)} disabled={!isEditing} />
                                </div>
                                <div className="space-y-1">
                                <Label htmlFor="age">Idade</Label>
                                <Input id="age" type="number" value={editablePatient.age || ''} onChange={(e) => handleInputChange('age', e.target.value)} disabled={!isEditing} />
                                </div>
                                <div className="space-y-1">
                                <Label htmlFor="occupation">Profissão</Label>
                                <Input id="occupation" value={editablePatient.occupation || ''} onChange={(e) => handleInputChange('occupation', e.target.value)} disabled={!isEditing} />
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="historico" className="mt-4">
                           <p className="text-sm text-gray-600">Seção de histórico médico em desenvolvimento.</p>
                        </TabsContent>
                    </Tabs>
                </div>
                
                <DialogFooter className="p-6 bg-white/80 backdrop-blur-sm border-t flex justify-between">
                  <div>
                    {isEditing ? (
                      <Button onClick={handleUpdatePatient} className="bg-green-600 hover:bg-green-700">
                        <Save className="w-4 h-4 mr-2" />
                        Salvar Alterações
                      </Button>
                    ) : (
                      <Button variant="outline" onClick={handleScheduleAppointment}>
                        <CalendarPlus className="w-4 h-4 mr-2" />
                        Marcar Consulta
                      </Button>
                    )}
                  </div>
                
                <Button onClick={() => navigate(`/app/prontuarios/${selectedPaciente.id}`)}>
                  <FileText className="w-4 h-4 mr-2" />
                  Acessar Prontuário Completo
                </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default Pacientes;