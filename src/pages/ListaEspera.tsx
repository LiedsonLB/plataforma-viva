import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  Users, 
  Clock, 
  Calendar, 
  Phone, 
  Mail, 
  AlertCircle, 
  CheckCircle,
  ArrowLeft,
  Plus,
  Search,
  Filter
} from "lucide-react";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';

interface WaitingListEntry {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  createdAt: string;
  priority: string;
  status: string;
  reason: string;
  notes?: string | null;
  preferredModality?: string | null;
  preferredPeriod?: string | null;
}

const ListaEspera = () => {
  const navigate = useNavigate();
  
  const [waitingList, setWaitingList] = useState<WaitingListEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPrioridade, setFilterPrioridade] = useState("todas");
  const [filterStatus, setFilterStatus] = useState("todos");

  const [newEntryData, setNewEntryData] = useState({
    name: '', phone: '', email: '', priority: 'media', reason: '', notes: '', preferredModality: 'presencial', preferredPeriod: 'manha'
  });

  useEffect(() => {
    const fetchWaitingList = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get('http://localhost:3333/api/waiting-list');
        setWaitingList(response.data);
      } catch (error) {
        toast.error("Erro ao buscar a lista de espera.");
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchWaitingList();
  }, []);

  const handleAddEntry = async () => {
    if (!newEntryData.name || !newEntryData.phone || !newEntryData.reason) {
      toast.warning("Nome, telefone e motivo são obrigatórios.");
      return;
    }
    try {
      const response = await axios.post('http://localhost:3333/api/waiting-list', newEntryData);
      setWaitingList(prev => [...prev, response.data]);
      toast.success(`${response.data.name} foi adicionado(a) à lista de espera!`);
      setIsDialogOpen(false);
      setNewEntryData({ name: '', phone: '', email: '', priority: 'media', reason: '', notes: '', preferredModality: 'presencial', preferredPeriod: 'manha' });
    } catch (error) {
      toast.error("Não foi possível adicionar o paciente.");
    }
  };
  
  // CORREÇÃO: Função que estava faltando
  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      const response = await axios.put(`http://localhost:3333/api/waiting-list/${id}`, { status: newStatus });
      setWaitingList(prev => prev.map(item => item.id === id ? response.data : item));
      toast.info(`Status do paciente atualizado para "${newStatus}".`);
    } catch (error) {
      toast.error("Não foi possível atualizar o status.");
    }
  };

  const handleSchedulePatient = async (paciente: WaitingListEntry) => {
    try {
      await axios.delete(`http://localhost:3333/api/waiting-list/${paciente.id}`);
      setWaitingList(prev => prev.filter(item => item.id !== paciente.id));
      toast.success(`${paciente.name} removido(a) da lista de espera e pronto para agendamento.`);
      navigate('/app/agendamentos/novo', { state: { pacienteNome: paciente.name } });
    } catch (error) {
      toast.error("Não foi possível agendar o paciente.");
    }
  };

  const getPrioridadeColor = (prioridade: string) => {
    const colors: { [key: string]: string } = {
      'urgente': 'bg-red-100 text-red-800 border-red-200',
      'alta': 'bg-orange-100 text-orange-800 border-orange-200',
      'media': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'baixa': 'bg-green-100 text-green-800 border-green-200'
    };
    return colors[prioridade] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'aguardando': 'bg-gray-100 text-gray-800 border-gray-200',
      'contatado': 'bg-blue-100 text-blue-800 border-blue-200',
      'agendado': 'bg-green-100 text-green-800 border-green-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const filteredPacientes = waitingList.filter(paciente => {
    const matchesSearch = paciente.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         paciente.phone.includes(searchTerm);
    const matchesPrioridade = filterPrioridade === 'todas' || paciente.priority === filterPrioridade;
    const matchesStatus = filterStatus === 'todos' || paciente.status === filterStatus;
    return matchesSearch && matchesPrioridade && matchesStatus;
  });

  const calculateDaysWaiting = (createdAt: string) => {
    const createdDate = new Date(createdAt);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - createdDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => navigate('/app/dashboard/psicologo')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Lista de Espera</h1>
            <p className="text-gray-600">Gerenciar pacientes aguardando atendimento</p>
          </div>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Adicionar à Lista
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Adicionar Paciente à Lista de Espera</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nome Completo *</Label>
                  <Input value={newEntryData.name} onChange={(e) => setNewEntryData({...newEntryData, name: e.target.value})} placeholder="Nome do paciente" />
                </div>
                <div className="space-y-2">
                  <Label>Telefone *</Label>
                  <Input value={newEntryData.phone} onChange={(e) => setNewEntryData({...newEntryData, phone: e.target.value})} placeholder="(00) 00000-0000" />
                </div>
              </div>
              <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={newEntryData.email} onChange={(e) => setNewEntryData({...newEntryData, email: e.target.value})} type="email" placeholder="email@exemplo.com" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Prioridade *</Label>
                  <Select value={newEntryData.priority} onValueChange={(value) => setNewEntryData({...newEntryData, priority: value})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="urgente">Urgente</SelectItem>
                      <SelectItem value="alta">Alta</SelectItem>
                      <SelectItem value="media">Média</SelectItem>
                      <SelectItem value="baixa">Baixa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Modalidade Preferida</Label>
                  <Select value={newEntryData.preferredModality} onValueChange={(value) => setNewEntryData({...newEntryData, preferredModality: value})}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="presencial">Presencial</SelectItem>
                      <SelectItem value="online">Online</SelectItem>
                      <SelectItem value="ambas">Ambas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Motivo da Consulta *</Label>
                <Textarea value={newEntryData.reason} onChange={(e) => setNewEntryData({...newEntryData, reason: e.target.value})} placeholder="Descreva o motivo da consulta..." />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                <Button onClick={handleAddEntry}>Adicionar à Lista</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total na Lista</p>
                <p className="text-2xl font-bold">{waitingList.length}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Urgentes</p>
                <p className="text-2xl font-bold text-red-600">
                  {waitingList.filter(p => p.priority === 'urgente').length}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Já Agendados</p>
                <p className="text-2xl font-bold text-green-600">
                  {waitingList.filter(p => p.status === 'agendado').length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tempo Médio (dias)</p>
                <p className="text-2xl font-bold">
                  {waitingList.length > 0 ? Math.round(waitingList.reduce((acc, p) => acc + calculateDaysWaiting(p.createdAt), 0) / waitingList.length) : 0}
                </p>
              </div>
              <Clock className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por nome ou telefone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterPrioridade} onValueChange={setFilterPrioridade}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrar por prioridade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas as prioridades</SelectItem>
                <SelectItem value="urgente">Urgente</SelectItem>
                <SelectItem value="alta">Alta</SelectItem>
                <SelectItem value="media">Média</SelectItem>
                <SelectItem value="baixa">Baixa</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os status</SelectItem>
                <SelectItem value="aguardando">Aguardando</SelectItem>
                <SelectItem value="contatado">Contatado</SelectItem>
                <SelectItem value="agendado">Agendado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {isLoading ? <Card className="bg-white"><CardContent className="text-center py-12 text-gray-500">Carregando pacientes...</CardContent></Card> : 
        filteredPacientes.map((paciente) => (
          <Card key={paciente.id} className="bg-white hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <Avatar className="w-12 h-12">
                      <AvatarImage src="/placeholder.svg" />
                      <AvatarFallback>
                        {paciente.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{paciente.name}</h3>
                        <p className="text-gray-600">{paciente.reason}</p>
                      </div>
                      <div className="flex gap-2">
                        <Badge className={`${getPrioridadeColor(paciente.priority)} border capitalize`}>
                          {paciente.priority}
                        </Badge>
                        <Badge className={`${getStatusColor(paciente.status)} border capitalize`}>
                          {paciente.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2 text-gray-600"><Phone className="w-4 h-4" /><span>{paciente.phone}</span></div>
                      <div className="flex items-center gap-2 text-gray-600"><Mail className="w-4 h-4" /><span>{paciente.email || 'N/A'}</span></div>
                      <div className="flex items-center gap-2 text-gray-600"><Clock className="w-4 h-4" /><span>{calculateDaysWaiting(paciente.createdAt)} dias na lista</span></div>
                    </div>
                    {paciente.notes && (
                      <div className="bg-gray-50 p-3 rounded-lg"><p className="text-sm text-gray-700">{paciente.notes}</p></div>
                    )}
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">Preferências:</span>
                      <Badge variant="outline">{paciente.preferredModality}</Badge>
                      <Badge variant="outline">{paciente.preferredPeriod}</Badge>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 ml-4">
                  <Button size="sm" onClick={() => handleSchedulePatient(paciente)} className="bg-green-600 hover:bg-green-700">
                    <Calendar className="w-4 h-4 mr-1" />
                    Agendar
                  </Button>
                  {paciente.status === 'aguardando' && (
                    <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(paciente.id, 'contatado')}>
                      <Phone className="w-4 h-4 mr-1" />
                      Contatar
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {!isLoading && filteredPacientes.length === 0 && (
        <Card className="bg-white">
          <CardContent className="text-center py-12">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum paciente encontrado
            </h3>
            <p className="text-gray-500">
              Não há pacientes na lista de espera com os filtros selecionados.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ListaEspera;