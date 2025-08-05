// server/src/routes/assessmentRoutes.ts
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

/**
 * @route   POST /api/assessments/:patientId
 * @desc    Cria uma nova avaliação para um paciente
 */
router.post('/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const assessmentData = req.body;

    if (!assessmentData || !assessmentData.type || assessmentData.score == null) {
      return res.status(400).json({ message: 'Dados da avaliação são inválidos.' });
    }

    const newAssessment = await prisma.assessment.create({
      data: {
        patientId: patientId, // Conecta a avaliação ao paciente
        type: assessmentData.type,
        date: new Date(assessmentData.date),
        score: assessmentData.score,
        maxScore: assessmentData.maxScore,
        notes: assessmentData.notes,
      },
    });

    console.log(`API: Nova avaliação (${assessmentData.type}) criada para o paciente ID ${patientId}`);
    res.status(201).json(newAssessment);

  } catch (error) {
    console.error('Erro ao criar nova avaliação:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;