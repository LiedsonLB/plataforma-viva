import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

// Rota para buscar os dados do dashboard do psicólogo
router.get('/psicologo', async (req, res) => {
  try {
    const period = req.query.period || 'today'; // Pega o período da URL, padrão é 'today'

    // --- LÓGICA DE DATAS DINÂMICA ---
    const today = new Date();
    let startDate, endDate;

    switch (period) {
      case 'week':
        startDate = new Date(today);
        startDate.setDate(today.getDate() - today.getDay()); // Início da semana (Domingo)
        startDate.setHours(0, 0, 0, 0);
        
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6); // Fim da semana (Sábado)
        endDate.setHours(23, 59, 59, 999);
        break;
      
      case 'month':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        startDate.setHours(0, 0, 0, 0);

        endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        endDate.setHours(23, 59, 59, 999);
        break;

      default: // 'today'
        startDate = new Date();
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date();
        endDate.setHours(23, 59, 59, 999);
        break;
    }

    // --- 1. Métricas Chave (KPIs) ---
    const activePatientsCount = await prisma.patient.count({ where: { status: 'active' } });
    const newPatientsThisMonth = await prisma.patient.count({
      where: { createdAt: { gte: new Date(today.getFullYear(), today.getMonth(), 1) } },
    });
    const alertsCount = await prisma.alert.count({ where: { isActive: true } });
    
    // --- 2. Agendamentos (Agora com filtro de período) ---
    const appointments = await prisma.appointment.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        patient: { select: { name: true } },
      },
      orderBy: { time: 'asc' },
    });
    
    const presencialCount = appointments.filter(a => a.modality === 'presencial').length;
    const onlineCount = appointments.filter(a => a.modality === 'online').length;

    // ... (Restante do código da rota continua igual)
    const priorityPatients = await prisma.patient.findMany({ /* ...código existente... */ });
    const completedSessions = await prisma.therapySession.count({ where: { status: 'completed' }});
    const canceledSessions = await prisma.therapySession.count({ where: { status: 'cancelled' }});
    const satisfactionRate = 94; // Placeholder

    res.status(200).json({
      kpis: {
        activePatients: activePatientsCount,
        newPatientsThisMonth: newPatientsThisMonth,
        appointments: appointments, // Retorna a lista de agendamentos filtrada
        presencialCount: presencialCount,
        onlineCount: onlineCount,
        alerts: alertsCount,
        completedSessions: completedSessions,
        canceledSessions: canceledSessions,
        satisfactionRate: satisfactionRate
      },
      priorityPatients,
    });

  } catch (error) {
    console.error("Erro ao buscar dados do dashboard:", error);
    res.status(500).json({ message: "Erro interno do servidor" });
  }
});

export default router;