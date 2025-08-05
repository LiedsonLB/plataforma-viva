import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

// Rota para OBTER todos os pacientes na lista de espera
router.get('/', async (req, res) => {
  try {
    const waitingList = await prisma.waitingListEntry.findMany({
      orderBy: {
        createdAt: 'asc',
      },
    });
    res.status(200).json(waitingList);
  } catch (error) {
    console.error('Erro ao buscar a lista de espera:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Rota para ADICIONAR um novo paciente à lista de espera
router.post('/', async (req, res) => {
  try {
    // CORREÇÃO: Capturando os campos corretos do corpo da requisição
    const { name, phone, email, priority, reason, notes, preferredModality, preferredPeriod } = req.body;

    if (!name || !phone || !priority || !reason) {
      return res.status(400).json({ message: 'Nome, telefone, prioridade e motivo são obrigatórios.' });
    }

    const newEntry = await prisma.waitingListEntry.create({
      data: {
        name,
        phone,
        email,
        priority,
        reason,
        notes,
        preferredModality, // <-- Nome corrigido
        preferredPeriod,   // <-- Novo campo adicionado
        status: 'aguardando',
      },
    });

    res.status(201).json(newEntry);
  } catch (error) {
    console.error('Erro ao adicionar na lista de espera:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Rota para ATUALIZAR o status de um paciente na lista
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority, notes } = req.body;

    const updatedEntry = await prisma.waitingListEntry.update({
      where: { id },
      data: {
        status,
        priority,
        notes,
      },
    });

    res.status(200).json(updatedEntry);
  } catch (error) {
    console.error('Erro ao atualizar entrada da lista de espera:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Rota para REMOVER um paciente da lista de espera
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.waitingListEntry.delete({
      where: { id },
    });
    res.status(204).send();
  } catch (error) {
    console.error('Erro ao remover da lista de espera:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;