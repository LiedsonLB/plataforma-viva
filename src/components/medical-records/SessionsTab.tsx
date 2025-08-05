import React from 'react';
import { ComprehensivePatient, EnhancedTherapySession } from '@/types/enhanced-patient';
import SessionManager from '@/components/patient-management/SessionManager';
import axios from 'axios';
import { toast } from 'sonner';
import { TherapySession, ComplexPatient } from '@/types/patient';

interface SessionsTabProps {
  patient: ComprehensivePatient;
  onUpdatePatient: (patient: ComprehensivePatient) => void;
}

const SessionsTab: React.FC<SessionsTabProps> = ({ patient, onUpdatePatient }) => {

  const handleAddSession = async (newSessionData: Omit<TherapySession, 'id'>) => {
    try {
      const response = await axios.post(
        `http://localhost:3333/api/sessions/${patient.id}`, 
        newSessionData
      );
      
      const updatedPatientData = response.data;
      
      const comprehensivePatient = convertToComprehensive(updatedPatientData);
      
      onUpdatePatient(comprehensivePatient);
      toast.success("Nova sessão registrada e métricas atualizadas!");

    } catch (error) {
      console.error("Erro ao adicionar sessão:", error);
      toast.error("Não foi possível registrar a nova sessão.");
    }
  };

  return (
    <div className="space-y-6">
      <SessionManager
        patient={patient}
        onAddSession={handleAddSession}
      />
    </div>
  );
};

const convertToComprehensive = (complexPatient: ComplexPatient): ComprehensivePatient => {
  const enhancedSessions: EnhancedTherapySession[] = (complexPatient.sessions || []).map((session: TherapySession) => ({
    ...session,
    objectives: [],
    techniques: [],
    homeworkTasks: session.homework ? [{ description: session.homework, completed: false }] : [],
    nextSessionPlan: '',
    progressNotes: '',
    clinicalObservations: '',
    medications: {
      discussed: false,
      changes: [],
      adherence: 0
    }
  }));

  return {
    ...complexPatient,
    medicalHistory: {
      allergies: (complexPatient.medicalHistory as any)?.allergiesJson || [],
      currentMedications: (complexPatient.medicalHistory as any)?.medicationsJson || [],
      chronicConditions: (complexPatient.medicalHistory as any)?.chronicJson || [],
      surgeries: (complexPatient.medicalHistory as any)?.surgeriesJson || [],
      medicalExams: [], medications: [], detailedSurgeries: [], familyHistory: [], hospitalizations: [], vaccinationHistory: []
    },
    psychologicalProfile: {
      personalityTraits: [], copingStrategies: [], stressors: [],
      supportNetwork: { family: 3, friends: 2, professional: 4, community: 2 },
      riskFactors: { suicide: 'low', selfHarm: 'low', substance: 'low', violence: 'low' },
      resilenceFactors: []
    },
    sessions: enhancedSessions,
    // --- CORREÇÃO APLICADA AQUI ---
    appointments: complexPatient.appointments || [],
    assessments: complexPatient.assessments || [],
    treatmentPlan: complexPatient.treatmentPlan,
    scaleApplications: [],
    clinicalNotes: [],
    alerts: [],
    socialHistory: {
      education: complexPatient.education || '',
      occupation: complexPatient.occupation || '',
      maritalStatus: complexPatient.maritalStatus || '',
      children: 0,
      livingArrangement: '',
      socioeconomicStatus: complexPatient.income || ''
    }
  };
};


export default SessionsTab;