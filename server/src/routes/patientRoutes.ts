import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();

/**
 * @route   GET /api/patients
 * @desc    Obtém a lista de todos os pacientes COM seus dados de prontuário
 */
router.get('/', async (req, res) => {
  try {
    console.log('API: Buscando pacientes e prontuários no banco de dados...');
    
    // --- CORREÇÃO APLICADA AQUI ---
    // Usamos 'include' para buscar todos os dados relacionados de cada paciente
    const patients = await prisma.patient.findMany({
      include: {
        appointments: true,   // Inclui os agendamentos
        sessions: true,       // Inclui as sessões de terapia
        assessments: true,    // Inclui as avaliações
        treatmentPlan: true,  // Inclui o plano de tratamento
        medicalHistory: true, // Inclui o histórico médico
      },
      orderBy: {
        createdAt: 'desc' // Ordena os pacientes mais recentes primeiro
      }
    });
    
    res.status(200).json(patients);

  } catch (error) {
    console.error('Erro ao buscar pacientes:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

/**
 * @route   GET /api/patients/:id
 * @desc    Obtém um paciente específico COM seu prontuário completo
 */
router.get('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const patient = await prisma.patient.findUnique({
        where: { id: id },
        // Também usamos 'include' aqui para a busca de um único paciente
        include: {
          appointments: true,
          sessions: true,
          assessments: true,
          treatmentPlan: true,
          medicalHistory: true,
        },
      });
      
      if (patient) {
        res.status(200).json(patient);
      } else {
        res.status(404).json({ message: 'Paciente não encontrado' });
      }
    } catch (error) {
      console.error(`Erro ao buscar paciente ${req.params.id}:`, error);
      res.status(500).json({ message: 'Erro interno do servidor' });
    }
});


/**
 * @route   POST /api/patients
 * @desc    Cria um novo paciente
 */
router.post('/', async (req, res) => {
  try {
    const patientData = req.body;

    if (!patientData || !patientData.name || !patientData.cpf) {
      return res.status(400).json({ message: 'Dados do paciente são inválidos.' });
    }

    const newPatient = await prisma.patient.create({
      data: {
        name: patientData.name,
        email: patientData.email,
        phone: patientData.phone,
        cpf: patientData.cpf,
        age: patientData.age,
        occupation: patientData.occupation,
        status: patientData.status,
        priority: patientData.priority,
      },
    });

    console.log(`API: Paciente "${newPatient.name}" criado no banco de dados.`);
    res.status(201).json(newPatient);

  } catch (error) {
    console.error('Erro ao criar novo paciente:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

/**
 * @route   PUT /api/patients/:id
 * @desc    Atualiza um paciente existente
 */
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updatedPatient = await prisma.patient.update({
            where: { id: id },
            data: req.body,
        });

        console.log(`API: Paciente ID ${id} atualizado no banco de dados.`);
        res.status(200).json(updatedPatient);
    } catch (error) {
        console.error(`Erro ao atualizar paciente ${req.params.id}:`, error);
        res.status(404).json({ message: 'Paciente não encontrado' });
    }
});

/**
 * @route   DELETE /api/patients/:id
 * @desc    Remove um paciente
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.patient.delete({
            where: { id: id },
        });

        console.log(`API: Paciente ID ${id} removido do banco de dados.`);
        res.status(204).send();
    } catch (error) {
        console.error(`Erro ao deletar paciente ${req.params.id}:`, error);
        res.status(404).json({ message: 'Paciente não encontrado' });
    }
});

export default router;