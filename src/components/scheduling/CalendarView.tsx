// src/components/scheduling/CalendarView.tsx (VERSÃO FINAL E CORRIGIDA)

import React, { useMemo } from 'react';
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, User } from "lucide-react";

interface Appointment {
  id: string;
  title: string;
  patient: string;
  professional: string;
  date: string; // Espera-se formato YYYY-MM-DD
  time: string;
  duration: number;
  type: string;
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  modality: 'presencial' | 'online' | 'hibrido';
}

interface CalendarViewProps {
  appointments: Appointment[];
  selectedDate: Date | undefined;
  onDateSelect: (date: Date | undefined) => void;
}

// Helper para formatar uma data para YYYY-MM-DD, ignorando fuso horário de forma segura
const toYYYYMMDD = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};


const CalendarView: React.FC<CalendarViewProps> = ({ appointments, selectedDate, onDateSelect }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  // === LÓGICA DE DATAS UNIFICADA ===
  // Agora, criamos um Set (conjunto) de strings 'YYYY-MM-DD' para uma verificação rápida e precisa.
  const daysWithAppointments = useMemo(() => {
    return new Set(appointments.map(apt => apt.date));
  }, [appointments]);

  const appointmentsForSelectedDay = appointments.filter(apt => {
    if (!selectedDate) return false;
    // Comparamos as datas formatadas como texto, o que é mais seguro
    return apt.date === toYYYYMMDD(selectedDate);
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Calendário</CardTitle>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={onDateSelect}
            className="rounded-md border"
            components={{
              // O componente DayContent agora usa a mesma lógica de string
              DayContent: (props) => {
                const dateString = toYYYYMMDD(props.date);
                const hasAppointment = daysWithAppointments.has(dateString);
                return (
                  <div className="relative">
                    {props.date.getDate()}
                    {hasAppointment && (
                      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    )}
                  </div>
                );
              }
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            Agendamentos - {selectedDate?.toLocaleDateString('pt-BR')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 h-[300px] overflow-y-auto pr-2">
          {appointmentsForSelectedDay.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500 text-center py-8">
                Nenhum agendamento para esta data
              </p>
            </div>
          ) : (
            appointmentsForSelectedDay.map((appointment) => (
              <div key={appointment.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-gray-800">{appointment.title}</h4>
                  <Badge className={getStatusColor(appointment.status)}>
                    {appointment.status}
                  </Badge>
                </div>
                <div className="space-y-1 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>{appointment.patient}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{appointment.time} ({appointment.duration}min)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{appointment.professional}</span>
                    <span className="text-gray-400">•</span>
                    <span className="capitalize">{appointment.modality}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CalendarView;