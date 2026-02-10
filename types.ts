
export enum AutonomyLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export enum MedRisk {
  CRITICAL = 'CRITICAL',
  STANDARD = 'STANDARD',
  SUPPLEMENT = 'SUPPLEMENT',
}

export enum MedStatus {
  CONFIRMED = 'CONFIRMED',
  POSTPONED = 'POSTPONED',
  DELAYED = 'DELAYED',
  SEEN_NO_RESPONSE = 'SEEN_NO_RESPONSE',
  MISSED = 'MISSED',
  UNDELIVERED = 'UNDELIVERED',
  PENDING = 'PENDING',
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
}

export interface Medication {
  id: string;
  name: string;
  purpose: string;
  dosage: string;
  time: string; // e.g. "08:00"
  risk: MedRisk;
  frequencyPerDay: number;
  durationDays: number;
  startDate: string; // ISO String
  notes?: string;
}

export interface SeniorProfile {
  name: string;
  phone: string;
  timezone: string;
  language: 'English' | 'Spanish';
  autonomy: AutonomyLevel;
}

export interface CaregiverProfile {
  name: string;
  phone: string;
  alertChannel: 'WhatsApp' | 'SMS' | 'Email';
}

export interface LogEntry {
  id: string;
  medicationId: string;
  scheduledTime: string;
  actualTime?: string;
  status: MedStatus;
  notes?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}
