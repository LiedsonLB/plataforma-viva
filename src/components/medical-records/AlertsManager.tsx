import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { 
  AlertTriangle, Bell, Check, Plus, Shield
} from "lucide-react";
import { ComprehensivePatient, PatientAlert } from '@/types/enhanced-patient'; // Importar PatientAlert
import axios from 'axios';
import { toast } from 'sonner';

interface AlertsManagerProps {
  patient: ComprehensivePatient;
  onUpdatePatient: (patient: ComprehensivePatient) => void;
}

const AlertsManager: React.FC<AlertsManagerProps> = ({ patient, onUpdatePatient }) => {
  const [filter, setFilter] = useState<'active' | 'resolved'>('active');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newAlert, setNewAlert] = useState({ message: '', severity: 'medium' });

  const alerts: PatientAlert[] = patient.alerts || [];
  
  // --- INÍCIO DA CORREÇÃO ---
  // A lógica de filtragem agora usa `isActive`, que corresponde ao schema e ao tipo
  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'active') return alert.isActive;
    return !alert.isActive;
  });
  // --- FIM DA CORREÇÃO ---

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleResolveAlert = async (alertId: string) => {
    try {
      await axios.put(`http://localhost:3333/api/alerts/${alertId}/resolve`);
      const updatedAlerts = alerts.map(a => a.id === alertId ? { ...a, isActive: false, resolvedAt: new Date().toISOString() } : a);
      onUpdatePatient({ ...patient, alerts: updatedAlerts });
      toast.success("Alerta resolvido com sucesso!");
    } catch (error) {
      toast.error("Não foi possível resolver o alerta.");
    }
  };

  const handleAddAlert = async () => {
    if (!newAlert.message) {
      toast.warning("A mensagem do alerta não pode estar vazia.");
      return;
    }
    try {
      const response = await axios.post(`http://localhost:3333/api/alerts/${patient.id}`, newAlert);
      onUpdatePatient({ ...patient, alerts: [...alerts, response.data] });
      toast.success("Novo alerta criado!");
      setIsDialogOpen(false);
      setNewAlert({ message: '', severity: 'medium' });
    } catch (error) {
      toast.error("Não foi possível criar o alerta.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Alertas do Paciente</h3>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" />Novo Alerta Manual</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Novo Alerta para {patient.name}</DialogTitle>
              <DialogDescription>
                Adicione um alerta manual para indicar uma necessidade de atenção especial.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="severity">Nível de Severidade</Label>
                <Select value={newAlert.severity} onValueChange={(value) => setNewAlert(prev => ({ ...prev, severity: value }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="medium">Médio</SelectItem>
                    <SelectItem value="high">Alto</SelectItem>
                    <SelectItem value="critical">Crítico</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Mensagem do Alerta</Label>
                <Textarea id="message" value={newAlert.message} onChange={(e) => setNewAlert(prev => ({...prev, message: e.target.value}))} placeholder="Descreva o motivo do alerta..." />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button onClick={handleAddAlert}>Salvar Alerta</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-2">
        <Button variant={filter === 'active' ? 'destructive' : 'outline'} onClick={() => setFilter('active')} size="sm">
          <AlertTriangle className="w-4 h-4 mr-1" /> Ativos
        </Button>
        <Button variant={filter === 'resolved' ? 'default' : 'outline'} onClick={() => setFilter('resolved')} size="sm">
          <Check className="w-4 h-4 mr-1" /> Resolvidos
        </Button>
      </div>

      <div className="space-y-4">
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map(alert => (
            <Card key={alert.id} className={alert.isActive ? `border-l-4 ${getSeverityColor(alert.severity).split(' ')[2]}` : ''}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                       <Badge className={`${getSeverityColor(alert.severity)} capitalize`}>{alert.severity}</Badge>
                       <Badge variant="outline" className="capitalize">{alert.type.replace('_', ' ').toLowerCase()}</Badge>
                    </div>
                    <p className="text-gray-900 font-medium">{alert.message}</p>
                    <p className="text-xs text-gray-600">
                      Criado em: {new Date(alert.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  {alert.isActive && (
                    <Button variant="outline" size="sm" onClick={() => handleResolveAlert(alert.id)}>
                      <Check className="w-4 h-4 mr-1" /> Resolver
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed">
            <Bell className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <h3 className="text-lg font-medium">
              {filter === 'active' ? 'Nenhum alerta ativo' : 'Nenhum alerta resolvido'}
            </h3>
            <p className="text-sm text-gray-500">Tudo parece tranquilo por aqui.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertsManager;