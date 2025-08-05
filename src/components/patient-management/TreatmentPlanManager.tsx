import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Target, 
  Edit, 
  Plus,
  Save,
  CheckCircle,
  Trash2,
  Calendar,
  Shield,
  Clock,
  Wand2,
  FileText
} from "lucide-react";
import { TreatmentPlan } from '@/types/patient';
import axios from 'axios';
import { toast } from 'sonner';
import { ComprehensivePatient } from '@/types/enhanced-patient';

interface TreatmentPlanManagerProps {
  patient: ComprehensivePatient;
  onUpdatePatient: (patient: ComprehensivePatient) => void;
}

const TreatmentPlanManager: React.FC<TreatmentPlanManagerProps> = ({ 
  patient, 
  onUpdatePatient 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Partial<TreatmentPlan>>({});

  const treatmentPlan = patient.treatmentPlan;

  useEffect(() => {
    if (isEditing) {
      setEditingPlan(treatmentPlan || {
        diagnosis: [],
        objectives: [],
        techniques: [],
        riskLevel: 'low',
        frequency: '',
        duration: ''
      });
    }
  }, [isEditing, treatmentPlan]);
  
  const riskLevels = {
    low: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Baixo' },
    medium: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Médio' },
    high: { color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'Alto' },
    critical: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Crítico' }
  };

  const handleSavePlan = async () => {
    // Transforma a string de técnicas em um array
    const planToSave = {
      ...editingPlan,
      techniques: typeof editingPlan.techniques === 'string' 
        ? (editingPlan.techniques as string).split(',').map(t => t.trim()).filter(Boolean)
        : editingPlan.techniques,
    };

    try {
      let response;
      if (treatmentPlan?.id) {
        response = await axios.put(`http://localhost:3333/api/treatment-plans/${treatmentPlan.id}`, planToSave);
      } else {
        response = await axios.post(`http://localhost:3333/api/treatment-plans/${patient.id}`, planToSave);
      }
      
      onUpdatePatient({ ...patient, treatmentPlan: response.data });
      setIsEditing(false);
      toast.success("Plano de Tratamento salvo com sucesso!");

    } catch (error) {
      console.error("Erro ao salvar plano de tratamento:", error);
      toast.error("Não foi possível salvar o plano de tratamento.");
    }
  };

  const calculateProgress = () => {
    if (!treatmentPlan?.objectives || treatmentPlan.objectives.length === 0) return 0;
    const achieved = treatmentPlan.objectives.filter(obj => obj.achieved).length;
    return (achieved / treatmentPlan.objectives.length) * 100;
  };
  
  const handleFieldChange = (field: keyof TreatmentPlan, value: any) => {
    setEditingPlan(prev => ({...prev, [field]: value }));
  };
  
  const handleObjectiveChange = (index: number, field: string, value: any) => {
    const updatedObjectives = [...(editingPlan.objectives || [])];
    updatedObjectives[index] = { ...updatedObjectives[index], [field]: value };
    handleFieldChange('objectives', updatedObjectives);
  };
  
  const addObjective = () => {
    const newObjective = { goal: '', deadline: '', achieved: false };
    handleFieldChange('objectives', [...(editingPlan.objectives || []), newObjective]);
  };

  const removeObjective = (index: number) => {
    const updatedObjectives = (editingPlan.objectives || []).filter((_, i) => i !== index);
    handleFieldChange('objectives', updatedObjectives);
  };

  const toggleObjectiveStatus = (index: number) => {
    const updatedObjectives = [...(treatmentPlan?.objectives || [])];
    updatedObjectives[index] = { ...updatedObjectives[index], achieved: !updatedObjectives[index].achieved };
    handleSavePlan(); // Salva automaticamente ao alterar o status
  }

  if (!treatmentPlan && !isEditing) {
    return (
      <Card className="border-gray-200 text-center py-12">
        <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum Plano de Tratamento Ativo</h3>
        <p className="text-gray-500 mb-4">Crie um plano de tratamento personalizado para este paciente.</p>
        <Button onClick={() => setIsEditing(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Criar Plano de Tratamento
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <FileText />
          Plano de Tratamento
        </h3>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button variant="outline" onClick={() => setIsEditing(false)}>Cancelar</Button>
              <Button onClick={handleSavePlan} className="bg-green-600 hover:bg-green-700">
                <Save className="w-4 h-4 mr-2" />
                Salvar Plano
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              <Edit className="w-4 h-4 mr-2" />
              Editar Plano
            </Button>
          )}
        </div>
      </div>

      {isEditing ? (
        // --- MODO DE EDIÇÃO ---
        <Card className="border-gray-200">
          <CardContent className="pt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Diagnóstico(s)</Label>
                <Input value={(editingPlan.diagnosis || []).join(', ')} onChange={(e) => handleFieldChange('diagnosis', e.target.value.split(','))} placeholder="Ex: F32.1, F41.1" />
              </div>
              <div className="space-y-2">
                <Label>Frequência</Label>
                <Input value={editingPlan.frequency || ''} onChange={(e) => handleFieldChange('frequency', e.target.value)} placeholder="Ex: Semanal" />
              </div>
              <div className="space-y-2">
                <Label>Duração Estimada</Label>
                <Input value={editingPlan.duration || ''} onChange={(e) => handleFieldChange('duration', e.target.value)} placeholder="Ex: 6 meses" />
              </div>
              <div className="space-y-2">
                <Label>Nível de Risco</Label>
                <Select value={editingPlan.riskLevel} onValueChange={(value: any) => handleFieldChange('riskLevel', value)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(riskLevels).map(([key, level]) => (<SelectItem key={key} value={key}>{level.label}</SelectItem>))}</SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
                <Label>Técnicas Terapêuticas (separadas por vírgula)</Label>
                <Textarea value={Array.isArray(editingPlan.techniques) ? editingPlan.techniques.join(', ') : editingPlan.techniques} onChange={(e) => handleFieldChange('techniques', e.target.value)} rows={2} placeholder="Ex: TCC, Psicoeducação, Mindfulness" />
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                  <h4 className="font-medium">Objetivos Terapêuticos</h4>
                  <Button size="sm" onClick={addObjective}><Plus className="w-4 h-4 mr-1" /> Adicionar Objetivo</Button>
              </div>
              {(editingPlan.objectives || []).map((obj, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-center">
                  <Input className="col-span-7" value={obj.goal} onChange={(e) => handleObjectiveChange(index, 'goal', e.target.value)} placeholder="Descreva o objetivo..." />
                  <Input className="col-span-4" type="date" value={obj.deadline.split('T')[0]} onChange={(e) => handleObjectiveChange(index, 'deadline', e.target.value)} />
                  <Button size="icon" variant="ghost" className="col-span-1" onClick={() => removeObjective(index)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        // --- MODO DE VISUALIZAÇÃO ---
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Target/> Objetivos Ativos</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-sm">Progresso:</span>
                  <Progress value={calculateProgress()} className="flex-1" />
                  <span className="text-sm font-bold">{Math.round(calculateProgress())}%</span>
                </div>
                {(treatmentPlan?.objectives || []).map((obj, index) => (
                  <div key={index} className={`flex items-start gap-3 p-3 rounded-md border ${obj.achieved ? 'bg-green-50 border-green-200' : 'bg-white'}`}>
                    <button onClick={() => toggleObjectiveStatus(index)}>
                      {obj.achieved ? <CheckCircle className="w-5 h-5 text-green-500 mt-1" /> : <div className="w-5 h-5 rounded-full border-2 border-gray-400 mt-1"/>}
                    </button>
                    <div className="flex-1">
                      <p className={`font-medium ${obj.achieved ? 'line-through text-gray-500' : 'text-gray-800'}`}>{obj.goal}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1"><Calendar className="w-3 h-3"/>Prazo: {new Date(obj.deadline).toLocaleDateString('pt-BR')}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle className="text-base">Resumo do Plano</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center gap-2"><Shield className="w-4 h-4 text-gray-500"/><strong>Risco:</strong> <Badge className={riskLevels[treatmentPlan?.riskLevel || 'low'].color}>{riskLevels[treatmentPlan?.riskLevel || 'low'].label}</Badge></div>
                <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-gray-500"/><strong>Frequência:</strong> <span>{treatmentPlan?.frequency || 'N/A'}</span></div>
                <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-gray-500"/><strong>Duração:</strong> <span>{treatmentPlan?.duration || 'N/A'}</span></div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Diagnósticos</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {(treatmentPlan?.diagnosis || []).map((diag, i) => <Badge key={i} variant="secondary">{diag}</Badge>)}
              </CardContent>
            </Card>
             <Card>
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><Wand2/> Técnicas</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {(treatmentPlan?.techniques || []).map((tech, i) => <Badge key={i} variant="outline">{tech}</Badge>)}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default TreatmentPlanManager;