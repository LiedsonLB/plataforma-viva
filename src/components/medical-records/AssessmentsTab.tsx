import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { ComprehensivePatient } from '@/types/enhanced-patient';
import { Heart, TrendingUp, Calendar, Droplets, Smile, Activity } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface AssessmentsTabProps {
  patient: ComprehensivePatient;
  onUpdatePatient: (patient: ComprehensivePatient) => void;
}

const AssessmentsTab: React.FC<AssessmentsTabProps> = ({ patient }) => {
  // Prepara os dados para o gráfico e histórico
  const moodData = [...(patient.sessions || [])]
    .filter(session => session.status === 'completed')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(session => ({
      date: new Date(session.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      humor: session.mood,
      notes: session.notes,
    }));

  // Dados simulados para o mapa de calor (últimos 30 dias)
  const generateHeatmapData = () => {
    const data = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      data.push({
        date: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        fullDate: date,
        mood: Math.floor(Math.random() * 10) + 1,
        water: Math.floor(Math.random() * 11), // 0-10 copos
        day: date.getDate(),
        weekday: date.getDay()
      });
    }
    return data;
  };

  // Dados simulados para histórico de atividades
  const generateActivityHistory = () => {
    const activities = ['CORRIDA', 'CAMINHADA', 'CICLISMO'];
    const data = [];
    const today = new Date();

    for (let i = 0; i < 15; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      
      const activityType = activities[Math.floor(Math.random() * activities.length)];
      let duration, distance, avgHeartRate, calories;

      switch (activityType) {
        case 'CORRIDA':
          duration = Math.floor(Math.random() * 60) + 20; // 20-80 min
          distance = Math.floor(Math.random() * 10) + 3; // 3-13 km
          avgHeartRate = Math.floor(Math.random() * 40) + 140; // 140-180 bpm
          calories = Math.floor(duration * 12 + Math.random() * 100);
          break;
        case 'CAMINHADA':
          duration = Math.floor(Math.random() * 90) + 30; // 30-120 min
          distance = Math.floor(Math.random() * 8) + 2; // 2-10 km
          avgHeartRate = Math.floor(Math.random() * 30) + 100; // 100-130 bpm
          calories = Math.floor(duration * 4 + Math.random() * 50);
          break;
        case 'CICLISMO':
          duration = Math.floor(Math.random() * 120) + 45; // 45-165 min
          distance = Math.floor(Math.random() * 25) + 10; // 10-35 km
          avgHeartRate = Math.floor(Math.random() * 35) + 120; // 120-155 bpm
          calories = Math.floor(duration * 8 + Math.random() * 150);
          break;
      }

      data.push({
        id: i,
        type: activityType,
        date: date.toLocaleDateString('pt-BR'),
        time: `${Math.floor(Math.random() * 12) + 6}:${Math.floor(Math.random() * 6)}0`,
        duration,
        distance,
        avgHeartRate,
        calories,
        fullDate: date
      });
    }

    return data.sort((a, b) => b.fullDate.getTime() - a.fullDate.getTime());
  };

  const heatmapData = generateHeatmapData();
  const activityHistory = generateActivityHistory();

  // Função para obter a cor baseada na intensidade
  const getIntensityColor = (value: number, max: number, type: 'mood' | 'water') => {
    const intensity = value / max;
    if (type === 'mood') {
      // Gradiente de vermelho (baixo) para verde (alto)
      if (intensity < 0.3) return 'bg-red-200 border-red-300';
      if (intensity < 0.6) return 'bg-yellow-200 border-yellow-300';
      return 'bg-green-200 border-green-300';
    } else {
      // Gradiente de azul claro para azul escuro
      if (intensity < 0.3) return 'bg-blue-100 border-blue-200';
      if (intensity < 0.6) return 'bg-blue-200 border-blue-300';
      return 'bg-blue-300 border-blue-400';
    }
  };

  // Função para obter ícone e cor da atividade
  const getActivityStyle = (type: string) => {
    switch (type) {
      case 'CORRIDA':
        return { 
          icon: '🏃‍♂️', 
          bgColor: 'bg-gradient-to-br from-red-50 to-red-100', 
          borderColor: 'border-red-200',
          textColor: 'text-red-700'
        };
      case 'CAMINHADA':
        return { 
          icon: '🚶‍♂️', 
          bgColor: 'bg-gradient-to-br from-green-50 to-green-100', 
          borderColor: 'border-green-200',
          textColor: 'text-green-700'
        };
      case 'CICLISMO':
        return { 
          icon: '🚴‍♂️', 
          bgColor: 'bg-gradient-to-br from-blue-50 to-blue-100', 
          borderColor: 'border-blue-200',
          textColor: 'text-blue-700'
        };
      default:
        return { 
          icon: '💪', 
          bgColor: 'bg-gradient-to-br from-gray-50 to-gray-100', 
          borderColor: 'border-gray-200',
          textColor: 'text-gray-700'
        };
    }
  };

  return (
    <div className="space-y-8 p-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      {/* Gráfico de Evolução do Humor - HEADER CORRIGIDO */}
      <Card className="shadow-xl border-0 bg-white overflow-hidden">
        <CardHeader className="relative bg-white border-b border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-gray-800 mb-1">
                Evolução do Humor do Paciente
              </CardTitle>
              <p className="text-sm text-gray-500">Acompanhe a progressão do bem-estar ao longo do tempo</p>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-purple-600"></div>
        </CardHeader>
        <CardContent className="h-[400px] p-8">
          {moodData.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={moodData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e1e5e9" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  stroke="#64748b"
                />
                <YAxis 
                  domain={[0, 10]} 
                  width={40}
                  tick={{ fontSize: 12 }}
                  stroke="#64748b"
                />
                <Tooltip 
                  formatter={(value) => [`${value}/10`, 'Humor']}
                  labelFormatter={(label) => `Data: ${label}`}
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white'
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="humor" 
                  stroke="url(#gradientLine)"
                  strokeWidth={4}
                  activeDot={{ r: 10, fill: '#3B82F6' }} 
                  name="Pontuação de Humor"
                  dot={{ fill: '#3B82F6', r: 6 }}
                />
                <defs>
                  <linearGradient id="gradientLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                  <TrendingUp className="w-10 h-10 text-gray-400" />
                </div>
                <p className="text-gray-500 text-lg">É necessário ter pelo menos duas sessões registradas para exibir o gráfico.</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mapa de Calor de Atividades - HEADER CORRIGIDO */}
      <Card className="shadow-xl border-0 bg-white overflow-hidden">
        <CardHeader className="relative bg-white border-b border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-gray-800 mb-1">
                Mapa de Calor - Atividades Diárias
              </CardTitle>
              <p className="text-sm text-gray-500">Visualização dos últimos 30 dias de humor e hidratação</p>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-600"></div>
        </CardHeader>
        <CardContent className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Humor Heatmap */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Smile className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg font-semibold text-gray-800">Humor Registrado</h3>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                  <div key={day} className="text-center text-xs font-medium text-gray-500 p-2">
                    {day}
                  </div>
                ))}
                {heatmapData.map((day, index) => (
                  <div
                    key={index}
                    className={`aspect-square rounded-lg border-2 flex items-center justify-center text-xs font-bold cursor-pointer transition-all hover:scale-110 hover:shadow-lg ${getIntensityColor(day.mood, 10, 'mood')}`}
                    title={`${day.date}: Humor ${day.mood}/10`}
                  >
                    {day.mood}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
                <span>Baixo</span>
                <div className="flex gap-1">
                  <div className="w-3 h-3 bg-red-200 rounded"></div>
                  <div className="w-3 h-3 bg-yellow-200 rounded"></div>
                  <div className="w-3 h-3 bg-green-200 rounded"></div>
                </div>
                <span>Alto</span>
              </div>
            </div>

            {/* Water Heatmap */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Droplets className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800">Consumo de Água (copos)</h3>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                  <div key={day} className="text-center text-xs font-medium text-gray-500 p-2">
                    {day}
                  </div>
                ))}
                {heatmapData.map((day, index) => (
                  <div
                    key={index}
                    className={`aspect-square rounded-lg border-2 flex items-center justify-center text-xs font-bold cursor-pointer transition-all hover:scale-110 hover:shadow-lg ${getIntensityColor(day.water, 10, 'water')}`}
                    title={`${day.date}: ${day.water} copos de água`}
                  >
                    {day.water}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
                <span>Pouco</span>
                <div className="flex gap-1">
                  <div className="w-3 h-3 bg-blue-100 rounded"></div>
                  <div className="w-3 h-3 bg-blue-200 rounded"></div>
                  <div className="w-3 h-3 bg-blue-300 rounded"></div>
                </div>
                <span>Muito</span>
              </div>
            </div>
          </div>

          {/* Estatísticas resumidas */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
              <div className="text-green-600 text-sm font-medium">Humor Médio</div>
              <div className="text-2xl font-bold text-green-800">
                {(heatmapData.reduce((acc, day) => acc + day.mood, 0) / heatmapData.length).toFixed(1)}/10
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
              <div className="text-blue-600 text-sm font-medium">Água Média/Dia</div>
              <div className="text-2xl font-bold text-blue-800">
                {(heatmapData.reduce((acc, day) => acc + day.water, 0) / heatmapData.length).toFixed(1)} copos
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
              <div className="text-purple-600 text-sm font-medium">Melhor Humor</div>
              <div className="text-2xl font-bold text-purple-800">
                {Math.max(...heatmapData.map(d => d.mood))}/10
              </div>
            </div>
            <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 p-4 rounded-xl border border-cyan-200">
              <div className="text-cyan-600 text-sm font-medium">Max Água/Dia</div>
              <div className="text-2xl font-bold text-cyan-800">
                {Math.max(...heatmapData.map(d => d.water))} copos
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Histórico de Humor por Sessão - HEADER CORRIGIDO */}
      <Card className="shadow-xl border-0 bg-white overflow-hidden">
        <CardHeader className="relative bg-white border-b border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-gray-800 mb-1">
                Histórico de Humor por Sessão
              </CardTitle>
              <p className="text-sm text-gray-500">Registro detalhado de cada sessão de acompanhamento</p>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-pink-600"></div>
        </CardHeader>
        <CardContent className="p-8">
          <ScrollArea className="h-80">
            <div className="space-y-4 pr-4">
              {moodData.length > 0 ? (
                [...moodData].reverse().map((session, index) => (
                  <div key={index} className="group p-6 border-2 border-gray-100 rounded-xl hover:border-rose-200 hover:bg-rose-50/50 transition-all duration-300 hover:shadow-lg">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <p className="font-semibold text-gray-800">Data: {session.date}</p>
                        </div>
                        <p className="text-gray-600 leading-relaxed">
                          <span className="font-medium">Notas:</span> {session.notes.substring(0, 150)}
                          {session.notes.length > 150 && '...'}
                        </p>
                      </div>
                      <div className="ml-6 text-center">
                        <div className="text-3xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
                          {session.humor}/10
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Humor</div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-10 h-10 text-gray-400" />
                  </div>
                  <p className="text-gray-500 text-lg">Nenhum registro de humor encontrado.</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* NOVA SEÇÃO: Histórico de Atividades Físicas */}
      <Card className="shadow-xl border-0 bg-white overflow-hidden">
        <CardHeader className="relative bg-white border-b border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-gray-800 mb-1">
                Histórico de Atividades Físicas
              </CardTitle>
              <p className="text-sm text-gray-500">Registro completo de exercícios e atividades monitoradas</p>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-red-600"></div>
        </CardHeader>
        <CardContent className="p-8">
          {/* Resumo das atividades */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-xl border border-red-200">
              <div className="text-red-600 text-sm font-medium">Total Corridas</div>
              <div className="text-2xl font-bold text-red-800">
                {activityHistory.filter(a => a.type === 'CORRIDA').length}
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
              <div className="text-green-600 text-sm font-medium">Total Caminhadas</div>
              <div className="text-2xl font-bold text-green-800">
                {activityHistory.filter(a => a.type === 'CAMINHADA').length}
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
              <div className="text-blue-600 text-sm font-medium">Total Ciclismo</div>
              <div className="text-2xl font-bold text-blue-800">
                {activityHistory.filter(a => a.type === 'CICLISMO').length}
              </div>
            </div>
          </div>

          {/* Lista de atividades */}
          <ScrollArea className="h-96">
            <div className="space-y-4 pr-4">
              {activityHistory.map((activity) => {
                const style = getActivityStyle(activity.type);
                return (
                  <div key={activity.id} className={`group p-6 border-2 rounded-xl hover:shadow-lg transition-all duration-300 ${style.bgColor} ${style.borderColor}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="text-4xl">{style.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className={`text-lg font-bold ${style.textColor}`}>{activity.type}</h3>
                            <span className="text-sm text-gray-500">•</span>
                            <span className="text-sm text-gray-600">{activity.date}</span>
                            <span className="text-sm text-gray-500">•</span>
                            <span className="text-sm text-gray-600">{activity.time}</span>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                            <div className="text-center">
                              <div className={`text-sm font-medium ${style.textColor}`}>Duração</div>
                              <div className="text-lg font-bold text-gray-800">{activity.duration}min</div>
                            </div>
                            <div className="text-center">
                              <div className={`text-sm font-medium ${style.textColor}`}>Distância</div>
                              <div className="text-lg font-bold text-gray-800">{activity.distance}km</div>
                            </div>
                            <div className="text-center">
                              <div className={`text-sm font-medium ${style.textColor}`}>FC Média</div>
                              <div className="text-lg font-bold text-gray-800">{activity.avgHeartRate} bpm</div>
                            </div>
                            <div className="text-center">
                              <div className={`text-sm font-medium ${style.textColor}`}>Calorias</div>
                              <div className="text-lg font-bold text-gray-800">{activity.calories} kcal</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

export default AssessmentsTab;
