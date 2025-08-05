import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import {
  Calendar,
  Video,
  Users,
  User,
  FileText,
  Plus,
  Heart,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  AlertCircle,
  Save,
  Sparkles
} from "lucide-react";
import { TherapySession } from '@/types/patient';
import { Button } from '@/components/ui/button';
import { TherapeuticCard } from '@/design-system/components/TherapeuticCard';

interface SessionManagerProps {
  patient: { id: string; sessions: TherapySession[]; treatmentPlan?: any };
  onAddSession: (sessionData: any) => void;
}

const SessionManager: React.FC<SessionManagerProps> = ({
  patient,
  onAddSession,
}) => {
  const [isNewSessionOpen, setIsNewSessionOpen] = useState(false);

  const [newSession, setNewSession] = useState({
    date: new Date().toISOString().split('T')[0],
    duration: 50,
    type: 'individual',
    mood: 5,
    notes: '',
    adherenceRating: 3,
    progressRating: 3,
    objectivesWorked: '',
    techniquesUsed: '',
  });

  const handleCreateSession = () => {
    const sessionDataForApi = {
      ...newSession,
      objectivesWorked: newSession.objectivesWorked.split(',').map(item => item.trim()).filter(Boolean),
      techniquesUsed: newSession.techniquesUsed.split(',').map(item => item.trim()).filter(Boolean),
    };

    onAddSession(sessionDataForApi);
    setIsNewSessionOpen(false);
    setNewSession({
      date: new Date().toISOString().split('T')[0],
      duration: 50, type: 'individual', mood: 5, notes: '',
      adherenceRating: 3, progressRating: 3,
      objectivesWorked: '', techniquesUsed: ''
    });
  };

  const sortedSessions = [...(patient.sessions || [])].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const getStatusInfo = (status: TherapySession['status']) => {
    switch (status) {
      case 'completed': return { icon: <CheckCircle className="w-4 h-4 text-green-600" />, color: 'bg-green-100 text-green-800' };
      case 'cancelled': return { icon: <XCircle className="w-4 h-4 text-red-600" />, color: 'bg-red-100 text-red-800' };
      case 'no-show': return { icon: <AlertCircle className="w-4 h-4 text-orange-600" />, color: 'bg-orange-100 text-orange-800' };
      default: return { icon: <Calendar className="w-4 h-4 text-gray-600" />, color: 'bg-gray-100 text-gray-800' };
    }
  };

  const getSessionTypeIcon = (type: TherapySession['type']) => {
    switch (type) {
      case 'online': return <Video className="w-4 h-4" />;
      case 'group': return <Users className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Sessões Terapêuticas</h3>
        <Dialog open={isNewSessionOpen} onOpenChange={setIsNewSessionOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md">
              <Plus className="w-4 h-4 mr-2" />
              Registrar Nova Sessão
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px] rounded-2xl p-0 bg-white shadow-xl border"> {/* MODIFICAÇÃO IMPORTANTE AQUI */}
            <DialogHeader className="text-center p-6 bg-gray-50 rounded-t-2xl">
              <DialogTitle className="text-2xl">Registro Estruturado de Sessão</DialogTitle>
              <DialogDescription>Responda as perguntas para avaliar o progresso.</DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-6 px-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="session-date">Data da Sessão</Label>
                    <Input id="session-date" type="date" value={newSession.date} onChange={(e) => setNewSession({...newSession, date: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="session-duration">Duração (min)</Label>
                    <Input id="session-duration" type="number" value={newSession.duration} onChange={(e) => setNewSession({...newSession, duration: parseInt(e.target.value, 10) || 0})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Humor do Paciente (1-10)</Label>
                  <div className="flex items-center gap-4">
                    <Slider value={[newSession.mood]} onValueChange={(value) => setNewSession({...newSession, mood: value [0]})} max={10} step={1} />
                    <Badge variant="secondary" className="text-base px-3">{newSession.mood}</Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Aderência do Paciente ao Plano (1-5)</Label>
                  <div className="flex items-center gap-4">
                    <Slider value={[newSession.adherenceRating]} onValueChange={(value) => setNewSession({...newSession, adherenceRating: value [0]})} max={5} step={1} />
                    <Badge variant="outline" className="text-base px-3">{newSession.adherenceRating}</Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Progresso Percebido na Sessão (1-5)</Label>
                  <div className="flex items-center gap-4">
                    <Slider value={[newSession.progressRating]} onValueChange={(value) => setNewSession({...newSession, progressRating: value [0]})} max={5} step={1} />
                    <Badge variant="outline" className="text-base px-3">{newSession.progressRating}</Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="session-notes">Anotações da Sessão (Evolução)</Label>
                  <Textarea id="session-notes" value={newSession.notes} onChange={(e) => setNewSession({...newSession, notes: e.target.value})} rows={5} placeholder="Descreva a evolução do paciente, temas abordados, etc." />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="session-objectives">Objetivos Trabalhados (separados por vírgula)</Label>
                  <Textarea id="session-objectives" value={newSession.objectivesWorked} onChange={(e) => setNewSession({...newSession, objectivesWorked: e.target.value})} rows={2} placeholder="Ex: Reestruturação cognitiva, Controle da raiva" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="session-techniques">Técnicas Utilizadas (separadas por vírgula)</Label>
                  <Textarea id="session-techniques" value={newSession.techniquesUsed} onChange={(e) => setNewSession({...newSession, techniquesUsed: e.target.value})} rows={2} placeholder="Ex: Psicoeducação, Respiração diafragmática" />
                </div>
              </div>
            </ScrollArea>
            <DialogFooter className="px-6 pb-6 pt-4 bg-gray-50 rounded-b-2xl">
              <Button variant="ghost" onClick={() => setIsNewSessionOpen(false)}>Cancelar</Button>
              <Button onClick={handleCreateSession}><Save className="w-4 h-4 mr-2" />Salvar Sessão</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <TherapeuticCard variant="glass">
        <CardHeader><CardTitle>Histórico de Sessões</CardTitle></CardHeader>
        <CardContent>
          <ScrollArea className="h-96 pr-4">
            {sortedSessions.length > 0 ? (
              <div className="space-y-4">
                {sortedSessions.map((session) => {
                  const statusInfo = getStatusInfo(session.status);
                  return (
                    <TherapeuticCard key={session.id} variant="therapeutic" padding="md">
                      <div className="flex justify-between items-start">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {getSessionTypeIcon(session.type)}
                              <h4 className="font-semibold text-gray-800">
                                Sessão {session.type} - {new Date(session.date).toLocaleDateString('pt-BR')}
                              </h4>
                            </div>
                            <Badge className={statusInfo.color}>{statusInfo.icon}{session.status}</Badge>
                          </div>

                          <p className="text-sm text-gray-700 bg-white/50 p-3 rounded-lg border">
                            <strong>Notas:</strong> {session.notes}
                          </p>

                          <div className="grid grid-cols-3 gap-4 text-sm pt-2">
                            <div className="flex items-center gap-2">
                              <Heart className="w-4 h-4 text-red-500" />
                              <span>Humor: <Badge variant="outline">{session.mood}/10</Badge></span>
                            </div>
                            <div className="flex items-center gap-2">
                              <TrendingUp className="w-4 h-4 text-green-500" />
                              <span>Progresso: <Badge variant="outline">{(session as any).progressRating || 'N/A'}/5</Badge></span>
                            </div>
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-blue-500" />
                              <span>Aderência: <Badge variant="outline">{(session as any).adherenceRating || 'N/A'}/5</Badge></span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </TherapeuticCard>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-center text-gray-500">
                <div>
                  <FileText className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                  <p>Nenhuma sessão registrada para este paciente.</p>
                </div>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </TherapeuticCard>
    </div>
  );
};

export default SessionManager;