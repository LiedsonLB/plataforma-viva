import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { 
  UserPlus, 
  Phone, 
  Mail, 
  Calendar, 
  Heart, 
  ArrowLeft,
  Save,
  User,
  MapPin,
  FileText
} from "lucide-react";
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; // Certifique-se de que o axios está importado

const NovosPacientes = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    // Dados básicos
    nome: '',
    cpf: '',
    rg: '',
    dataNascimento: '',
    genero: '',
    estadoCivil: '',
    telefone: '',
    email: '',
    
    // Endereço
    endereco: {
      rua: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      estado: '',
      cep: ''
    },
    
    // Dados profissionais
    profissao: '',
    escolaridade: '',
    renda: '',
    
    // Dados de saúde
    convenio: {
      possui: false,
      operadora: '',
      numero: '',
      validade: ''
    },
    
    // Contato de emergência
    contatoEmergencia: {
      nome: '',
      parentesco: '',
      telefone: '',
      email: ''
    },
    
    // Dados clínicos iniciais
    motivoConsulta: '',
    historicoTratamento: '',
    medicamentos: '',
    observacoes: '',
    prioridade: 'normal',
    
    // Preferências de atendimento
    modalidadePreferida: '',
    periodoPreferido: '',
    diasDisponiveis: []
  });

  const steps = [
    { id: 1, title: 'Dados Pessoais', icon: User },
    { id: 2, title: 'Contato & Endereço', icon: MapPin },
    { id: 3, title: 'Dados Clínicos', icon: Heart },
    { id: 4, title: 'Finalização', icon: FileText }
  ];

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const salvarPaciente = async () => {
    if (!formData.nome || !formData.cpf) {
      alert("Nome e CPF são obrigatórios!");
      return;
    }

    setIsSaving(true);
    try {
      // Criamos um objeto com a estrutura esperada pela API
      // Em um backend mais avançado, poderíamos enviar o objeto `formData` completo
      const patientDataForApi = {
        name: formData.nome,
        cpf: formData.cpf,
        email: formData.email,
        phone: formData.telefone,
        age: formData.dataNascimento ? new Date().getFullYear() - new Date(formData.dataNascimento).getFullYear() : 0,
        occupation: formData.profissao,
        status: 'active', // Definindo um status padrão
        priority: formData.prioridade,
        // Adicione outros campos simples conforme necessário
      };
      
      console.log('Enviando dados para a API:', patientDataForApi);
      const response = await axios.post('http://localhost:3333/api/patients', patientDataForApi);

      console.log('Paciente criado com sucesso!', response.data);
      alert(`Paciente "${response.data.name}" foi criado com sucesso!`);
      
      navigate('/app/pacientes'); 

    } catch (error) {
      console.error('Erro ao salvar paciente:', error);
      alert("Ocorreu um erro ao salvar o paciente. Verifique o console do navegador e do servidor.");
    } finally {
      setIsSaving(false);
    }
  };

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateNestedFormData = (parent: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [parent]: { ...prev[parent], [field]: value }
    }));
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
            <h1 className="text-3xl font-bold text-gray-900">Cadastro de Novo Paciente</h1>
            <p className="text-gray-600">Formulário completo de cadastro</p>
          </div>
        </div>
      </div>

      <Card className="bg-white">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  currentStep >= step.id 
                    ? 'bg-blue-600 border-blue-600 text-white' 
                    : 'border-gray-300 text-gray-400'
                }`}>
                  <step.icon className="w-5 h-5" />
                </div>
                <div className="ml-3">
                  <p className={`text-sm font-medium ${
                    currentStep >= step.id ? 'text-blue-600' : 'text-gray-400'
                  }`}>
                    Etapa {step.id}
                  </p>
                  <p className={`text-xs ${
                    currentStep >= step.id ? 'text-blue-600' : 'text-gray-400'
                  }`}>
                    {step.title}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 mx-4 ${
                    currentStep > step.id ? 'bg-blue-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${(currentStep / 4) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {React.createElement(steps[currentStep - 1].icon, { className: "w-6 h-6" })}
            {steps[currentStep - 1].title}
          </CardTitle>
          <CardDescription>
            {currentStep === 1 && "Informações básicas do paciente"}
            {currentStep === 2 && "Dados de contato e localização"}
            {currentStep === 3 && "Informações clínicas iniciais"}
            {currentStep === 4 && "Revisar e finalizar o cadastro"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {currentStep === 1 && (
            <div className="space-y-6">
               <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome Completo *</Label>
                  <Input 
                    id="nome" 
                    value={formData.nome}
                    onChange={(e) => updateFormData('nome', e.target.value)}
                    placeholder="Nome completo do paciente"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dataNascimento">Data de Nascimento *</Label>
                  <Input 
                    id="dataNascimento" 
                    type="date"
                    value={formData.dataNascimento}
                    onChange={(e) => updateFormData('dataNascimento', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cpf">CPF *</Label>
                  <Input 
                    id="cpf" 
                    placeholder="000.000.000-00"
                    value={formData.cpf}
                    onChange={(e) => updateFormData('cpf', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rg">RG</Label>
                  <Input 
                    id="rg" 
                    placeholder="00.000.000-0"
                    value={formData.rg}
                    onChange={(e) => updateFormData('rg', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium">Informações de Contato</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telefone">Telefone *</Label>
                  <Input 
                    id="telefone" 
                    placeholder="(00) 00000-0000"
                    value={formData.telefone}
                    onChange={(e) => updateFormData('telefone', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input 
                    id="email" 
                    type="email"
                    placeholder="email@exemplo.com"
                    value={formData.email}
                    onChange={(e) => updateFormData('email', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium">Informações Iniciais</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="motivoConsulta">Motivo da Consulta *</Label>
                  <Textarea 
                    id="motivoConsulta"
                    placeholder="Descreva o motivo principal que trouxe o paciente à consulta..."
                    value={formData.motivoConsulta}
                    onChange={(e) => updateFormData('motivoConsulta', e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="bg-gray-50 p-6 rounded-lg border">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                    <UserPlus className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{formData.nome}</h3>
                    <p className="text-gray-500">{formData.cpf}</p>
                  </div>
                  <Badge className="ml-auto">
                    Prioridade {formData.prioridade}
                  </Badge>
                </div>
                <div className="mt-6">
                  <h4 className="font-medium text-gray-900 mb-3">Motivo da Consulta</h4>
                  <p className="text-sm text-gray-600 bg-white p-3 rounded border">
                    {formData.motivoConsulta || 'Não informado'}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-8">
            {currentStep > 1 ? (
              <Button variant="outline" onClick={prevStep} disabled={isSaving}>
                Anterior
              </Button>
            ) : <div />}

            {currentStep < 4 ? (
              <Button onClick={nextStep} disabled={isSaving} className="bg-blue-600 hover:bg-blue-700">
                Próximo
              </Button>
            ) : (
              <Button 
                onClick={salvarPaciente}
                disabled={isSaving}
                className="bg-green-600 hover:bg-green-700"
              >
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? 'Salvando...' : 'Finalizar Cadastro'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NovosPacientes;