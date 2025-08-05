// src/types/enhanced-patient.ts

import { ComplexPatient, Assessment, TreatmentPlan, MedicalHistory, PatientContact } from "./patient";
import { MedicalExam, Medication, Surgery, FamilyHistory, ScaleApplication } from './medical';

// --- TIPOS BASE (Consistentes com o Backend) ---

export interface Appointment {
  id: string;
  title: string;
  date: string; 
  time: string;
  duration: number;
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  modality: 'presencial' | 'online' | 'hibrido';
  notes?: string;
  professional: string;
  patientId: string;
  createdAt: string;
  updatedAt: string;
  patient?: ComplexPatient; // Adicionado para incluir dados do paciente no agendamento
}

export interface TherapySession {
  id: string;
  date: string;
  duration: number;
  type: 'individual' | 'group' | 'family' | 'online';
  status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
  mood: number;
  notes: string;
  interventions: string[];
  homework?: string;
  nextSession?: string;
  recordingUrl?: string;
}

// --- INÍCIO DA CORREÇÃO ---
// Definição do tipo Alert para o frontend
export interface PatientAlert {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  isActive: boolean; // Corrigido de 'active' para 'isActive'
  createdAt: string;
  resolvedAt?: string;
}
// --- FIM DA CORREÇÃO ---


// --- TIPOS APRIMORADOS PARA O FRONTEND ---

export interface EnhancedMedicalHistory extends Omit<MedicalHistory, 'familyHistory'> {
  medicalExams: MedicalExam[];
  medications: Medication[];
  detailedSurgeries: Surgery[];
  familyHistory: FamilyHistory[];
  hospitalizations: {
    id: string;
    reason: string;
    hospital: string;
    admissionDate: string;
    dischargeDate: string;
    outcome: string;
  }[];
  vaccinationHistory: {
    id: string;
    vaccine: string;
    date: string;
    lot: string;
    administrator: string;
  }[];
}

export interface EnhancedTherapySession extends TherapySession {
  objectives: string[];
  techniques: string[];
  homeworkTasks: {
    description: string;
    completed: boolean;
    feedback?: string;
  }[];
  nextSessionPlan: string;
  progressNotes: string;
  clinicalObservations: string;
  medications: {
    discussed: boolean;
    changes: string[];
    adherence: number;
  };
}

export interface PsychologicalProfile {
  personalityTraits: string[];
  copingStrategies: string[];
  stressors: string[];
  supportNetwork: {
    family: number;
    friends: number;
    professional: number;
    community: number;
  };
  riskFactors: {
    suicide: 'low' | 'medium' | 'high' | 'critical';
    selfHarm: 'low' | 'medium' | 'high' | 'critical';
    substance: 'low' | 'medium' | 'high' | 'critical';
    violence: 'low' | 'medium' | 'high' | 'critical';
  };
  resilenceFactors: string[];
}

// --- TIPO PRINCIPAL E COMPLETO USADO NO FRONTEND ---

export interface ComprehensivePatient extends Omit<ComplexPatient, 'medicalHistory'> {
  appointments: Appointment[];
  // Sobrescrevemos os tipos básicos com os aprimorados
  medicalHistory: EnhancedMedicalHistory;
  sessions: EnhancedTherapySession[];
  
  // Adicionamos os novos perfis
  psychologicalProfile: PsychologicalProfile;
  scaleApplications: ScaleApplication[];
  
  // Adicionamos as novas listas de dados
  clinicalNotes: {
    id: string;
    date: string;
    type: 'evolution' | 'emergency' | 'consultation' | 'administrative';
    author: string;
    content: string;
    tags: string[];
  }[];
  alerts: PatientAlert[]; // <-- Tipo Corrigido
  socialHistory: {
    education: string;
    occupation: string;
    maritalStatus: string;
    children: number;
    livingArrangement: string;
    religiousBelief?: string;
    culturalBackground?: string;
    socioeconomicStatus: string;
  };
  riskHistory?: {
      date: string;
      score: number;
      level: 'low' | 'moderate' | 'high' | 'critical';
  }[];
}