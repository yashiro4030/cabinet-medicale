
export type AppointmentStatus = 'prévu' | 'effectué' | 'annulé';
export type PaymentStatus = 'non payé' | 'payé' | 'partiellement payé';
export type PaymentMethod = 'espèces' | 'carte' | 'autre';

export interface Patient {
  id: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  telephone: string;
  email: string;
  adresse?: string;
  notesMedicales?: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  date: string;
  heure: string;
  duree: number; // in minutes
  motif: string;
  status: AppointmentStatus;
  commentaire?: string;
}

export interface Service {
  id: string;
  nom: string;
  description: string;
  prixUnitaire: number;
  dureeEstimée?: number;
  actif: boolean;
}

export interface InvoiceLine {
  serviceId: string;
  quantite: number;
  prixUnitaire: number;
  sousTotal: number;
}

export interface Invoice {
  id: string;
  patientId: string;
  appointmentId: string;
  dateFacturation: string;
  montantTotal: number;
  status: PaymentStatus;
  moyenPaiement?: PaymentMethod;
  lignes: InvoiceLine[];
}
