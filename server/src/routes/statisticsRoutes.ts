import { Router } from 'express';
import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

// Rota principal para buscar todas as estatísticas
router.get('/', async (req, res) => {
  try {
    // --- 1. CÁLCULO DOS CARDS DE KPI (Sem alterações) ---
    const activePatientsCount = await prisma.patient.count({
      where: { status: 'active' },
    });

    const totalSessions = await prisma.therapySession.count();

    const patientsWithMetrics = await prisma.patient.findMany({
      where: { status: 'active' },
      select: { improvementRate: true, adherenceRate: true },
    });

    const averageImprovementRate = patientsWithMetrics.length > 0
      ? patientsWithMetrics.reduce((acc, p) => acc + (p.improvementRate || 0), 0) / patientsWithMetrics.length
      : 0;

    const averageAdherenceRate = patientsWithMetrics.length > 0
      ? patientsWithMetrics.reduce((acc, p) => acc + (p.adherenceRate || 0), 0) / patientsWithMetrics.length
      : 0;

    // --- 2. DADOS PARA GRÁFICO DE EVOLUÇÃO DE HUMOR (CORRIGIDO) ---
    const moodEvolutionRaw: any[] = await prisma.$queryRaw`
      SELECT DATE_TRUNC('month', "date") as month, AVG("mood") as avg_mood
      FROM "therapy_sessions"
      GROUP BY month
      ORDER BY month;
    `;
    
    const formattedMoodEvolution = moodEvolutionRaw.map(item => ({
        mes: new Date(item.month).toLocaleString('pt-BR', { month: 'short' }),
        humor: parseFloat(Number(item.avg_mood).toFixed(1) || '0'),
    }));

    // --- 3. DADOS PARA GRÁFICO DE DIAGNÓSTICOS (Sem alterações) ---
    const plans = await prisma.treatmentPlan.findMany({
      select: { diagnosisJson: true }
    });
    const diagnosisCounts: { [key: string]: number } = {};
    plans.forEach(plan => {
      const diagnoses = plan.diagnosisJson as string[];
      if (diagnoses && Array.isArray(diagnoses)) {
        diagnoses.forEach(diag => {
            const mainDiagnosis = diag.split(' ')[2] || "Outros";
            diagnosisCounts[mainDiagnosis] = (diagnosisCounts[mainDiagnosis] || 0) + 1;
        });
      }
    });
     const diagnosisDistribution = Object.entries(diagnosisCounts).map(([name, value]) => ({ name, value }));

    // --- 4. DADOS PARA GRÁFICO DE SESSÕES POR MODALIDADE (CORRIGIDO) ---
    const sessionsByModalityRaw: any[] = await prisma.$queryRaw`
        SELECT DATE_TRUNC('month', "date") as month, "modality", COUNT(id) as count
        FROM "appointments"
        GROUP BY month, "modality"
        ORDER BY month;
    `;
    
    const monthlySessions: {[key: string]: { date: Date, presencial: number, online: number }} = {};
    sessionsByModalityRaw.forEach(item => {
        const monthDate = new Date(item.month);
        const monthName = monthDate.toLocaleString('pt-BR', { month: 'short' });
        if(!monthlySessions[monthName]) {
            monthlySessions[monthName] = { date: monthDate, presencial: 0, online: 0 };
        }
        if(item.modality === 'presencial') {
            monthlySessions[monthName].presencial = Number(item.count);
        } else if (item.modality === 'online') {
            monthlySessions[monthName].online = Number(item.count);
        }
    });

    const sessionsDistribution = Object.entries(monthlySessions)
        .sort(([, a], [, b]) => a.date.getTime() - b.date.getTime())
        .map(([mes, data]) => ({
            mes,
            presencial: data.presencial,
            online: data.online
        }));

    // --- 5. ENVIANDO A RESPOSTA COMPLETA ---
    res.status(200).json({
      kpis: {
        activePatients: activePatientsCount,
        totalSessions: totalSessions,
        improvementRate: Math.round(averageImprovementRate),
        adherenceRate: Math.round(averageAdherenceRate),
      },
      moodEvolution: formattedMoodEvolution,
      diagnosisDistribution,
      sessionsDistribution,
    });

  } catch (error) {
    console.error("Erro ao buscar estatísticas:", error);
    res.status(500).json({ message: "Erro interno do servidor" });
  }
});

export default router;