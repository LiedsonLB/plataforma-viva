import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// Linha corrigida para resolver o problema de UI
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select-improved";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/sonner";
import { Calendar, Clock, User, Video, MapPin, Phone, PlusCircle } from "lucide-react";
import axios from 'axios';
import { ComplexPatient } from '@/types/patient';

interface NewAppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (appointment: any) => void;
}

const NewAppointmentDialog: React.FC<NewAppointmentDialogProps> = ({
  open,
  onOpenChange,
  onSubmit
}) => {
  const [formData, setFormData] = useState({
    patientId: '',
    professional: 'Dra. Ana Silva',
    title: '',
    date: '',
    time: '',
    duration: 60,
    modality: 'presencial',
    notes: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [patients, setPatients] = useState<ComplexPatient[]>([]);

  // Busca a lista de pacientes da API para popular o seletor
  useEffect(() => {
    if (open) {
      const fetchPatients = async () => {
        try {
          const response = await axios.get('http://localhost:3333/api/patients');
          setPatients(response.data);
        } catch (error) {
          console.error("Erro ao buscar pacientes para o formulário:", error);
          toast.error("Não foi possível carregar a lista de pacientes.");
        }
      };
      fetchPatients();
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.patientId || !formData.title || !formData.date || !formData.time) {
      toast.error('Paciente, tipo, data e horário são obrigatórios.');
      return;
    }

    setIsSaving(true);
    try {
      const appointmentData = {
        ...formData,
        status: 'scheduled',
      };

      const response = await axios.post('http://localhost:3333/api/appointments', appointmentData);

      onSubmit(response.data);
      toast.success('Agendamento criado com sucesso!');
      onOpenChange(false);
      
    } catch (error) {
      console.error("Erro ao criar agendamento:", error);
      toast.error("Não foi possível criar o agendamento.");
    } finally {
      setIsSaving(false);
    }
  };

  const appointmentTypes = [
    'Plantão Psicológico',
    'Psicoterapia Breve',
    'Consulta Médica',
    'Dinâmica de Grupo',
    'Avaliação Psicológica',
    'Consulta de Retorno'
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px] bg-gray-50 p-8 rounded-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <PlusCircle className="w-6 h-6 text-blue-600" />
            Novo Agendamento
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            Preencha os detalhes abaixo para criar uma nova consulta.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="patient" className="font-semibold text-gray-700">Paciente *</Label>
            <Select 
              value={formData.patientId} 
              onValueChange={(value) => setFormData({ ...formData, patientId: value })}
            >
              <SelectTrigger id="patient" className="h-11 bg-white">
                <SelectValue placeholder="Selecione um paciente da lista..." />
              </SelectTrigger>
              <SelectContent>
                {patients.map((patient) => (
                  <SelectItem key={patient.id} value={patient.id}>
                    {patient.name} - (CPF: ...{patient.cpf.slice(-4)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="type" className="font-semibold text-gray-700">Tipo de Consulta *</Label>
              <Select 
                value={formData.title} 
                onValueChange={(value) => setFormData({ ...formData, title: value })}
              >
                <SelectTrigger id="type" className="h-11 bg-white">
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  {appointmentTypes.map((type) => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

             <div className="space-y-2">
                <Label htmlFor="professional" className="font-semibold text-gray-700">Profissional</Label>
                <Input
                    id="professional"
                    value={formData.professional}
                    onChange={(e) => setFormData({ ...formData, professional: e.target.value })}
                    className="h-11 bg-white"
                />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="date" className="font-semibold text-gray-700">Data *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="h-11 bg-white"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time" className="font-semibold text-gray-700">Horário *</Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="h-11 bg-white"
                required
              />
            </div>
          </div>

           <div className="space-y-2">
            <Label htmlFor="notes" className="font-semibold text-gray-700">Observações</Label>
            <Textarea
              id="notes"
              placeholder="Adicione notas relevantes sobre o agendamento..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="bg-white"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
            <Button type="button" variant="outline" className="h-11" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button type="submit" className="h-11 bg-blue-600 hover:bg-blue-700 text-white" disabled={isSaving}>
              {isSaving ? 'Agendando...' : 'Confirmar Agendamento'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default NewAppointmentDialog;