import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();
const router = Router();

// Zod Schema para validação dos dados do Plano de Tratamento
const treatmentPlanSchema = z.object({
  diagnosis: z.array(z.string()).optional(),
  objectives: z.array(z.object({
    goal: z.string(),
    deadline: z.string(),
    achieved: z.boolean(),
  })).optional(),
  techniques: z.array(z.string()).optional(),
  frequency: z.string().optional(), // Mantido para validação, mas não salvo no DB
  duration: z.string().optional(),  // Mantido para validação, mas não salvo no DB
  riskLevel: z.enum(['low', 'medium', 'high', 'critical']).optional(),
});

// Rota para criar um novo plano de tratamento para um paciente
router.post('/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const validation = treatmentPlanSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({ message: "Dados inválidos", errors: validation.error.errors });
    }

    const planData = validation.data;

    const newPlan = await prisma.treatmentPlan.create({
      data: {
        patientId,
        // --- INÍCIO DA CORREÇÃO ---
        // Fornecemos valores padrão caso os campos opcionais não sejam enviados
        diagnosisJson: planData.diagnosis || [],
        objectivesJson: planData.objectives || [],
        techniquesJson: planData.techniques || [],
        riskLevel: planData.riskLevel || 'low', // Um valor padrão para o campo obrigatório
        // Os campos 'frequency' e 'duration' foram removidos pois não existem no schema.prisma
        // --- FIM DA CORREÇÃO ---
      },
    });

    res.status(201).json(newPlan);
  } catch (error) {
    console.error('Erro ao criar plano de tratamento:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Rota para atualizar um plano de tratamento existente
router.put('/:planId', async (req, res) => {
  try {
    const { planId } = req.params;
    const validation = treatmentPlanSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({ message: "Dados inválidos", errors: validation.error.errors });
    }
    
    const planData = validation.data;

    const updatedPlan = await prisma.treatmentPlan.update({
      where: { id: planId },
      data: {
        // --- INÍCIO DA CORREÇÃO ---
        // Usamos o "operador de coalescência nula" (??) para manter o valor existente
        // se um novo não for fornecido, evitando o erro de 'undefined'.
        diagnosisJson: planData.diagnosis,
        objectivesJson: planData.objectives,
        techniquesJson: planData.techniques,
        riskLevel: planData.riskLevel,
        // Os campos 'frequency' e 'duration' foram removidos pois não existem no schema.prisma
        // --- FIM DA CORREÇÃO ---
      },
    });

    res.status(200).json(updatedPlan);
  } catch (error) {
    console.error('Erro ao atualizar plano de tratamento:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;