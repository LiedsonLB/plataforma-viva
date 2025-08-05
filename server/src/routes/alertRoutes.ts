import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

// Rota para CRIAR um alerta manualmente
router.post('/:patientId', async (req, res) => {
  const { patientId } = req.params;
  const { severity, message } = req.body;

  if (!severity || !message) {
    return res.status(400).json({ message: 'Severidade e mensagem são obrigatórias.' });
  }

  try {
    const alert = await prisma.alert.create({
      data: {
        patientId,
        severity,
        message,
        type: 'MANUAL', // Indica que foi criado pelo profissional
      },
    });
    res.status(201).json(alert);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar alerta.' });
  }
});

// Rota para RESOLVER um alerta
router.put('/:alertId/resolve', async (req, res) => {
  const { alertId } = req.params;
  try {
    const alert = await prisma.alert.update({
      where: { id: alertId },
      data: {
        isActive: false,
        resolvedAt: new Date(),
      },
    });
    res.status(200).json(alert);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao resolver alerta.' });
  }
});

export default router;