import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

router.post('/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const sessionData = req.body;

    // 1. Cria a nova sessão
    await prisma.therapySession.create({
      data: {
        patientId: patientId,
        date: new Date(sessionData.date),
        duration: sessionData.duration,
        type: sessionData.type,
        status: 'completed',
        mood: sessionData.mood,
        notes: sessionData.notes,
        objectivesWorked: sessionData.objectivesWorked || [],
        techniquesUsed: sessionData.techniquesUsed || [],
        adherenceRating: sessionData.adherenceRating,
        progressRating: sessionData.progressRating,
      },
    });

    // 2. Busca todas as sessões para recalcular as métricas
    const allSessions = await prisma.therapySession.findMany({
      where: { patientId: patientId },
      orderBy: { date: 'asc' },
    });

    let updatedPatient;

    if (allSessions.length > 0) {
      const totalMood = allSessions.reduce((acc, s) => acc + s.mood, 0);
      const averageMood = totalMood / allSessions.length;

      const totalAdherence = allSessions.reduce((acc, s) => acc + (s.adherenceRating || 0), 0);
      const averageAdherence = totalAdherence / allSessions.length;
      const adherenceRate = (averageAdherence / 5) * 100;

      const totalProgress = allSessions.reduce((acc, s) => acc + (s.progressRating || 0), 0);
      const averageProgress = totalProgress / allSessions.length;
      const improvementRate = (averageProgress / 5) * 100;

      // 3. Atualiza o paciente com as novas métricas
      updatedPatient = await prisma.patient.update({
          where: { id: patientId },
          data: {
              totalSessions: allSessions.length,
              lastAppointment: new Date(sessionData.date),
              averageMood: parseFloat(averageMood.toFixed(1)),
              improvementRate: Math.round(improvementRate),
              adherenceRate: Math.round(adherenceRate),
          },
          // Inclui todos os dados relacionados para retornar ao frontend
          include: {
            sessions: true,
            assessments: true,
            treatmentPlan: true,
            medicalHistory: true,
          }
      });
    }

    // --- CORREÇÃO APLICADA AQUI ---
    // 4. Retorna o paciente completo e atualizado
    res.status(201).json(updatedPatient);

  } catch (error) {
    console.error('Erro ao criar nova sessão:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;