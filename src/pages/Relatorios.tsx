import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  BarChart3, 
  Download, 
  Users, 
  TrendingUp,
  ArrowLeft,
  PieChart,
  Activity,
  Target,
  Clock
} from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Cell, Pie, Legend } from 'recharts';
import axios from 'axios';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

// Interface para definir a estrutura dos dados que virão da API
interface StatisticsData {
  kpis: {
    activePatients: number;
    totalSessions: number;
    improvementRate: number;
    adherenceRate: number;
  };
  moodEvolution: { mes: string; humor: number }[];
  diagnosisDistribution: { name: string; value: number }[];
  sessionsDistribution: { mes: string; presencial: number; online: number }[];
}

const Relatorios = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<StatisticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [periodoSelecionado, setPeriodoSelecionado] = useState('ultimo-mes');

  // Hook para buscar os dados da API
  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get('http://localhost:3333/api/statistics', {
          params: { period: periodoSelecionado }
        });
        setStats(response.data);
      } catch (error) {
        toast.error("Não foi possível carregar as estatísticas.");
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStatistics();
  }, [periodoSelecionado]);

  // Cores para o gráfico de pizza
  const PIE_COLORS = ['#3B82F6', '#EF4444', '#F59E0B', '#10B981', '#8B5CF6'];

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (!stats) {
    return <div className="p-6">Não foi possível carregar os dados.</div>;
  }
  
  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Relatórios e Estatísticas</h1>
            <p className="text-gray-600">Análises detalhadas do seu consultório</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Select value={periodoSelecionado} onValueChange={setPeriodoSelecionado}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ultimo-mes">Último mês</SelectItem>
              <SelectItem value="ultimo-trimestre">Último trimestre</SelectItem>
              <SelectItem value="ultimo-ano">Último ano</SelectItem>
            </SelectContent>
          </Select>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Download className="w-4 h-4 mr-2" />
            Exportar Dados
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-white"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-600">Pacientes Ativos</p><p className="text-2xl font-bold">{stats.kpis.activePatients}</p></div><Users className="w-8 h-8 text-blue-600" /></div></CardContent></Card>
        <Card className="bg-white"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-600">Sessões Realizadas</p><p className="text-2xl font-bold">{stats.kpis.totalSessions}</p></div><Activity className="w-8 h-8 text-green-600" /></div></CardContent></Card>
        <Card className="bg-white"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-600">Taxa de Melhora</p><p className="text-2xl font-bold">{stats.kpis.improvementRate}%</p></div><Target className="w-8 h-8 text-purple-600" /></div></CardContent></Card>
        <Card className="bg-white"><CardContent className="p-6"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-600">Taxa de Adesão</p><p className="text-2xl font-bold">{stats.kpis.adherenceRate}%</p></div><Clock className="w-8 h-8 text-orange-600" /></div></CardContent></Card>
      </div>

      <Card className="bg-white">
        <CardHeader><CardTitle>Gráficos e Análises</CardTitle></CardHeader>
        <CardContent className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold mb-2">Evolução do Humor Médio</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={stats.moodEvolution}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="mes" /><YAxis domain={[0, 10]} /><Tooltip /><Line type="monotone" dataKey="humor" stroke="#3B82F6" strokeWidth={3} /></LineChart>
                </ResponsiveContainer>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Distribuição de Diagnósticos</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie data={stats.diagnosisDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                      {stats.diagnosisDistribution.map((entry, index) => (<Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Sessões por Modalidade</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.sessionsDistribution}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="mes" /><YAxis /><Tooltip /><Legend /><Bar dataKey="presencial" fill="#3B82F6" name="Presencial" /><Bar dataKey="online" fill="#10B981" name="Online" /></BarChart>
              </ResponsiveContainer>
            </div>
        </CardContent>
      </Card>

    </div>
  );
};

export default Relatorios;