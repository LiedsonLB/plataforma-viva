import { PrismaClient } from '@prisma/client';
import { complexPatients } from '../src/data/mockPatients';

const prisma = new PrismaClient();

async function main() {
  console.log(`Iniciando o processo de seeding completo...`);

  // Limpa as tabelas na ordem correta para evitar erros de chave estrangeira
  // (Filhos antes dos pais)
  console.log('Deletando dados antigos...');
  await prisma.appointment.deleteMany();
  await prisma.assessment.deleteMany();
  await prisma.therapySession.deleteMany();
  await prisma.treatmentPlan.deleteMany();
  await prisma.medicalHistory.deleteMany();
  await prisma.patient.deleteMany();
  console.log('Dados antigos deletados.');

  console.log('Criando novos dados a partir do mock...');
  // Itera sobre cada paciente do seu arquivo de mock
  for (const patientData of complexPatients) {
    // Cria o paciente principal
    const patient = await prisma.patient.create({
      data: {
        // Dados básicos e métricas
        name: patientData.name,
        email: patientData.email,
        phone: patientData.phone,
        cpf: patientData.cpf,
        rg: patientData.rg,
        birthDate: new Date(patientData.birthDate),
        age: patientData.age,
        gender: patientData.gender,
        occupation: patientData.occupation,
        status: patientData.status,
        priority: patientData.priority,
        totalSessions: patientData.totalSessions,
        averageMood: patientData.averageMood,
        improvementRate: patientData.improvementRate,
        adherenceRate: patientData.adherenceRate,
        
        // Criação dos dados RELACIONADOS ao prontuário
        medicalHistory: {
          create: {
            allergiesJson: patientData.medicalHistory.allergies,
            medicationsJson: patientData.medicalHistory.currentMedications,
            chronicJson: patientData.medicalHistory.chronicConditions,
            surgeriesJson: patientData.medicalHistory.surgeries,
          },
        },
        treatmentPlan: patientData.treatmentPlan ? {
          create: {
            diagnosisJson: patientData.treatmentPlan.diagnosis,
            objectivesJson: patientData.treatmentPlan.objectives,
            techniquesJson: patientData.treatmentPlan.techniques,
            riskLevel: patientData.treatmentPlan.riskLevel,
          },
        } : undefined,
      },
    });
    console.log(`-> Paciente criado: ${patient.name}`);

    // Cria as sessões relacionadas a este paciente
    if (patientData.sessions && patientData.sessions.length > 0) {
      for (const session of patientData.sessions) {
        await prisma.therapySession.create({
          data: {
            patientId: patient.id, // Conecta a sessão ao paciente
            date: new Date(session.date),
            duration: session.duration,
            type: session.type,
            status: session.status,
            mood: session.mood,
            notes: session.notes,
          },
        });
      }
      console.log(`   - ${patientData.sessions.length} sessões criadas para ${patient.name}`);
    }
    
    // Cria as avaliações relacionadas a este paciente
    if (patientData.assessments && patientData.assessments.length > 0) {
        for (const assessment of patientData.assessments) {
            await prisma.assessment.create({
                data: {
                    patientId: patient.id, // Conecta a avaliação ao paciente
                    type: assessment.type,
                    date: new Date(assessment.date),
                    score: assessment.score,
                    maxScore: assessment.maxScore,
                    notes: assessment.notes,
                }
            })
        }
        console.log(`   - ${patientData.assessments.length} avaliações criadas para ${patient.name}`);
    }
  }

  console.log(`\nSeeding completo finalizado com sucesso!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });