// server/src/routes/medicalHistoryRoutes.ts
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

/**
 * @route   PUT /api/history/:patientId
 * @desc    Cria ou Atualiza o histórico médico de um paciente
 */
router.put('/:patientId', async (req, res) => {
  const { patientId } = req.params;
  const historyData = req.body;

  try {
    const updatedHistory = await prisma.medicalHistory.upsert({
      where: { patientId: patientId },
      update: {
        allergiesJson: historyData.allergies,
        medicationsJson: historyData.currentMedications,
        chronicJson: historyData.chronicConditions,
        surgeriesJson: historyData.surgeries,
      },
      create: {
        patientId: patientId,
        allergiesJson: historyData.allergies,
        medicationsJson: historyData.currentMedications,
        chronicJson: historyData.chronicConditions,
        surgeriesJson: historyData.surgeries,
      },
    });

    console.log(`API: Histórico médico atualizado para o paciente ID ${patientId}`);
    res.status(200).json(updatedHistory);

  } catch (error) {
    console.error("Erro ao atualizar histórico médico:", error);
    res.status(500).json({ message: "Erro interno do servidor" });
  }
});

export default router;