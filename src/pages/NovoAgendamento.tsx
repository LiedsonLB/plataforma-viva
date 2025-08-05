import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select-improved";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  CalendarPlus, 
  Clock, 
  User, 
  Video, 
  MapPin, 
  Bell, 
  ArrowLeft,
  Save,
  Search,
  CheckCircle
} from "lucide-react";
import { useNavigate, useLocation } from 'react-router-dom';
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import axios from 'axios';
import { toast } from 'sonner';
import { ComplexPatient } from '@/types/patient';

const NovoAgendamento = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Estados do formulário
  const [formData, setFormData] = useState({
    patientId: '',
    professional: 'Dr(a). [Seu Nome]', // Padrão
    title: '',
    modality: '',
    date: new Date(),
    time: '',
    duration: 50,
    notes: '',
  });

  // Estados de controle da UI
  const [isSaving, setIsSaving] = useState(false);
  const [pacienteSelecionado, setPacienteSelecionado] = useState<{ id: string; nome: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<ComplexPatient[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Lógica para pré-preencher o paciente vindo da navegação
  useEffect(() => {
    const pacienteState = location.state as { pacienteId?: string; pacienteNome?: string };
    if (pacienteState?.pacienteId && pacienteState?.pacienteNome) {
      setPacienteSelecionado({ id: pacienteState.pacienteId, nome: pacienteState.pacienteNome });
      setFormData(prev => ({ ...prev, patientId: pacienteState.pacienteId }));
      toast.info(`Agendamento iniciado para: ${pacienteState.pacienteNome}`);
    }
  }, [location.state]);

  // Lógica para buscar pacientes enquanto o usuário digita
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }

    const searchDelay = setTimeout(async () => {
      setIsSearching(true);
      try {
        // Futuramente, o ideal é a API ter uma rota de busca: /api/patients?search=query
        const response = await axios.get('http://localhost:3333/api/patients');
        const allPatients: ComplexPatient[] = response.data;
        const filtered = allPatients.filter(p =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setSearchResults(filtered);
      } catch (error) {
        toast.error("Erro ao buscar pacientes.");
      } finally {
        setIsSearching(false);
      }
    }, 500); // Atraso para não sobrecarregar a API

    return () => clearTimeout(searchDelay);
  }, [searchQuery]);

  const handleSelectPaciente = (paciente: ComplexPatient) => {
    setPacienteSelecionado({ id: paciente.id, nome: paciente.name });
    setFormData(prev => ({ ...prev, patientId: paciente.id }));
    setSearchQuery(''); // Limpa a busca
    setSearchResults([]); // Esconde os resultados
  };

  const salvarAgendamento = async () => {
    if (!formData.patientId || !formData.title || !formData.date || !formData.time || !formData.modality) {
      toast.error("Paciente, tipo, modalidade, data e horário são obrigatórios.");
      return;
    }

    setIsSaving(true);
    try {
      const dadosParaApi = {
        ...formData,
        date: formData.date.toISOString(), // Envia a data no formato ISO que o Prisma espera
        status: 'scheduled', // Status padrão
      };
      
      await axios.post('http://localhost:3333/api/appointments', dadosParaApi);

      toast.success("Agendamento criado com sucesso!");
      navigate('/app/agendamentos');

    } catch (error) {
      console.error("Erro ao salvar agendamento:", error);
      toast.error("Ocorreu um erro ao salvar o agendamento.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleFieldChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const horariosDisponiveis = [
    '08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'
  ];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Novo Agendamento</h1>
            <p className="text-gray-600">Preencha os dados para criar uma nova consulta</p>
          </div>
        </div>
        
        <Button onClick={salvarAgendamento} disabled={isSaving} className="bg-green-600 hover:bg-green-700">
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? 'Salvando...' : 'Confirmar Agendamento'}
        </Button>
      </div>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><CalendarPlus className="w-5 h-5" />Dados do Agendamento</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* SELEÇÃO DE PACIENTE */}
          <div className="space-y-2">
            <Label>Paciente *</Label>
            {pacienteSelecionado ? (
              <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 font-medium text-green-800">
                  <CheckCircle className="w-5 h-5" />
                  <span>{pacienteSelecionado.nome}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setPacienteSelecionado(null)}>
                  Alterar
                </Button>
              </div>
            ) : (
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar paciente por nome..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
                {(searchResults.length > 0 || isSearching) && (
                  <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-10 max-h-48 overflow-y-auto mt-1">
                    {isSearching ? (
                      <div className="p-3 text-gray-500 text-center">Buscando...</div>
                    ) : searchResults.length > 0 ? (
                      searchResults.map((paciente) => (
                        <div
                          key={paciente.id}
                          className="p-3 hover:bg-gray-50 cursor-pointer border-b"
                          onClick={() => handleSelectPaciente(paciente)}
                        >
                          <div className="font-medium">{paciente.name}</div>
                          <div className="text-sm text-gray-500">{paciente.cpf}</div>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 text-gray-500 text-center">Nenhum paciente encontrado</div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* TIPO E MODALIDADE */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tipo de Consulta *</Label>
              <Select onValueChange={(value) => handleFieldChange('title', value)}>
                <SelectTrigger><SelectValue placeholder="Selecione o tipo" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Primeira Consulta">Primeira Consulta</SelectItem>
                  <SelectItem value="Retorno">Retorno</SelectItem>
                  <SelectItem value="Urgência">Urgência</SelectItem>
                  <SelectItem value="Avaliação Psicológica">Avaliação Psicológica</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Modalidade *</Label>
              <Select onValueChange={(value) => handleFieldChange('modality', value)}>
                <SelectTrigger><SelectValue placeholder="Selecione a modalidade" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="presencial"><div className="flex items-center gap-2"><MapPin className="w-4 h-4" />Presencial</div></SelectItem>
                  <SelectItem value="online"><div className="flex items-center gap-2"><Video className="w-4 h-4" />Online</div></SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* DATA E HORÁRIO */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Data *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    {format(formData.date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0"><CalendarComponent mode="single" selected={formData.date} onSelect={(date) => date && handleFieldChange('date', date)} initialFocus /></PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Horário *</Label>
              <Select onValueChange={(value) => handleFieldChange('time', value)}>
                <SelectTrigger><SelectValue placeholder="Selecionar horário" /></SelectTrigger>
                <SelectContent>{horariosDisponiveis.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Duração (min)</Label>
              <Select value={String(formData.duration)} onValueChange={(value) => handleFieldChange('duration', parseInt(value))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutos</SelectItem>
                  <SelectItem value="50">50 minutos</SelectItem>
                  <SelectItem value="60">60 minutos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* OBSERVAÇÕES */}
          <div className="space-y-2">
            <Label>Observações (Opcional)</Label>
            <Textarea 
              placeholder="Notas importantes sobre a consulta..."
              value={formData.notes}
              onChange={(e) => handleFieldChange('notes', e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NovoAgendamento;