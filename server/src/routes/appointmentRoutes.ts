import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

/**
 * @route   GET /api/appointments
 * @desc    Obtém a lista de todos os agendamentos
 */
router.get('/', async (req, res) => {
  try {
    const appointments = await prisma.appointment.findMany({
      // Incluímos os dados do paciente relacionado em cada agendamento
      include: {
        patient: true,
      },
    });
    res.status(200).json(appointments);
  } catch (error) {
    console.error('Erro ao buscar agendamentos:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

/**
 * @route   POST /api/appointments
 * @desc    Cria um novo agendamento
 */
router.post('/', async (req, res) => {
  try {
    const { patientId, date, time, title, ...rest } = req.body;

    if (!patientId || !date || !time || !title) {
      return res.status(400).json({ message: 'Dados do agendamento são inválidos.' });
    }

    const newAppointment = await prisma.appointment.create({
      data: {
        ...rest,
        title,
        time,
        date: new Date(date), // Converte a string de data para o formato DateTime
        patient: {
          connect: { id: patientId }, // Conecta o agendamento a um paciente existente
        },
      },
    });

    console.log(`API: Agendamento para "${title}" criado com sucesso.`);
    res.status(201).json(newAppointment);

  } catch (error) {
    console.error('Erro ao criar agendamento:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;