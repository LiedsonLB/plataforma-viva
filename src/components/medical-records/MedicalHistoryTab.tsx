import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"; // Usaremos Input em vez de Textarea
import { 
  Activity,
  AlertTriangle,
  Pill,
  Scissors,
  Plus,
  Edit,
  Save,
  X // Ícone para remover
} from "lucide-react";
import { ComprehensivePatient } from '@/types/enhanced-patient';
import { toast } from 'sonner';
import axios from 'axios';

interface MedicalHistoryTabProps {
  patient: ComprehensivePatient;
  onUpdatePatient: (patient: ComprehensivePatient) => void;
}

// Definindo um tipo para facilitar a manipulação dos campos
type HistoryField = 'allergies' | 'currentMedications' | 'chronicConditions';

const MedicalHistoryTab: React.FC<MedicalHistoryTabProps> = ({ patient, onUpdatePatient }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [historyData, setHistoryData] = useState({
    allergies: [] as string[],
    currentMedications: [] as string[],
    chronicConditions: [] as string[],
    // Cirurgias precisam de um tratamento especial que faremos no futuro
    surgeries: [] as { date: string; procedure: string; hospital: string; }[],
  });

  useEffect(() => {
    if (patient.medicalHistory) {
      setHistoryData({
        allergies: patient.medicalHistory.allergies || [],
        currentMedications: patient.medicalHistory.currentMedications || [],
        chronicConditions: patient.medicalHistory.chronicConditions || [],
        surgeries: patient.medicalHistory.surgeries || [],
      });
    }
  }, [patient]);

  // --- NOVAS FUNÇÕES PARA GERENCIAR AS LISTAS DINÂMICAS ---

  // Atualiza um item específico na lista
  const handleItemChange = (field: HistoryField, index: number, value: string) => {
    const updatedList = [...historyData[field]];
    updatedList[index] = value;
    setHistoryData(prev => ({ ...prev, [field]: updatedList }));
  };

  // Adiciona um novo campo de input vazio à lista
  const handleAddItem = (field: HistoryField) => {
    setHistoryData(prev => ({ ...prev, [field]: [...prev[field], ''] }));
  };

  // Remove um item da lista pelo seu índice
  const handleRemoveItem = (field: HistoryField, index: number) => {
    const updatedList = historyData[field].filter((_, i) => i !== index);
    setHistoryData(prev => ({ ...prev, [field]: updatedList }));
  };
  
  const handleSaveHistory = async () => {
    // Filtra itens vazios antes de salvar
    const cleanData = {
        ...historyData,
        allergies: historyData.allergies.filter(item => item.trim() !== ''),
        currentMedications: historyData.currentMedications.filter(item => item.trim() !== ''),
        chronicConditions: historyData.chronicConditions.filter(item => item.trim() !== ''),
    };

    try {
      const response = await axios.put(`http://localhost:3333/api/history/${patient.id}`, cleanData);
      
      onUpdatePatient({ ...patient, medicalHistory: response.data });
      
      setIsEditing(false);
      toast.success("Histórico médico salvo com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar histórico médico:", error);
      toast.error("Não foi possível salvar as alterações.");
    }
  };

  // Componente reutilizável para renderizar as listas
  const renderListSection = (title: string, field: HistoryField, icon: React.ReactNode) => (
    <Card>
        <CardHeader>
            <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">{icon}{title}</div>
                {isEditing && (
                    <Button size="sm" variant="outline" onClick={() => handleAddItem(field)}>
                        <Plus className="w-4 h-4 mr-1" /> Adicionar
                    </Button>
                )}
            </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
            {isEditing ? (
                historyData[field].map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                        <Input 
                            value={item}
                            onChange={(e) => handleItemChange(field, index, e.target.value)}
                            placeholder={`Digite ${title.toLowerCase().slice(0, -1)}...`}
                        />
                        <Button size="icon" variant="ghost" onClick={() => handleRemoveItem(field, index)}>
                            <X className="w-4 h-4 text-red-500" />
                        </Button>
                    </div>
                ))
            ) : (
                <p className="text-sm">{historyData[field].join(', ') || `Nenhuma ${title.toLowerCase()} registrada.`}</p>
            )}
            {isEditing && historyData[field].length === 0 && <p className="text-xs text-center text-gray-500">Clique em "Adicionar" para começar.</p>}
        </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Histórico Médico Detalhado</h3>
        {isEditing ? (
            <div className="flex gap-2">
                <Button variant="outline" onClick={() => setIsEditing(false)}>Cancelar</Button>
                <Button className="bg-green-600 hover:bg-green-700" onClick={handleSaveHistory}>
                    <Save className="w-4 h-4 mr-2" /> Salvar Histórico
                </Button>
            </div>
        ) : (
            <Button variant="outline" onClick={() => setIsEditing(true)}>
                <Edit className="w-4 h-4 mr-2" /> Editar Histórico
            </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {renderListSection("Alergias", "allergies", <AlertTriangle className="text-red-600"/>)}
        {renderListSection("Medicações Atuais", "currentMedications", <Pill className="text-green-600"/>)}
        {renderListSection("Condições Crônicas", "chronicConditions", <Activity className="text-orange-600"/>)}
        <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-blue-800"><Scissors />Cirurgias</CardTitle></CardHeader>
            <CardContent>
                 <p className="text-sm text-gray-500">A edição de cirurgias (com data e detalhes) será implementada em breve.</p>
            </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MedicalHistoryTab;