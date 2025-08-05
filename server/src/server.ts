// server/src/server.ts (versão atualizada)
import express from 'express';
import cors from 'cors';
import patientRoutes from './routes/patientRoutes';
import appointmentRoutes from './routes/appointmentRoutes';
import sessionRoutes from './routes/sessionRoutes';
import treatmentPlanRoutes from './routes/treatmentPlanRoutes';
import assessmentRoutes from './routes/assessmentRoutes';
import medicalHistoryRoutes from './routes/medicalHistoryRoutes';
import alertRoutes from './routes/alertRoutes';
import waitingListRoutes from './routes/waitingListRoutes';
import statisticsRoutes from './routes/statisticsRoutes';
import dashboardRoutes from './routes/dashboardRoutes'; // <-- 1. IMPORTAR

const app = express();
const PORT = 3333;

app.use(cors());
app.use(express.json());

// Rotas da API
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/treatment-plans', treatmentPlanRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/history', medicalHistoryRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/waiting-list', waitingListRoutes);
app.use('/api/statistics', statisticsRoutes);
app.use('/api/dashboard', dashboardRoutes); // <-- 2. USAR A ROTA

app.listen(PORT, () => {
  console.log(`🚀 Servidor Viva+ rodando na porta http://localhost:${PORT}`);
});