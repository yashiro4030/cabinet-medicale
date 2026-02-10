
import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Patient, Appointment, Service, Invoice } from './types';

interface AppState {
  patients: Patient[];
  appointments: Appointment[];
  services: Service[];
  invoices: Invoice[];
  addPatient: (p: Patient) => void;
  updatePatient: (p: Patient) => void;
  deletePatient: (id: string) => void;
  addAppointment: (a: Appointment) => void;
  updateAppointment: (a: Appointment) => void;
  addService: (s: Service) => void;
  updateService: (s: Service) => void;
  addInvoice: (i: Invoice) => void;
  updateInvoice: (i: Invoice) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [patients, setPatients] = useState<Patient[]>([
    { id: '1', nom: 'Wu', prenom: 'Candice', dateNaissance: '1985-05-12', telephone: '0612345678', email: 'c.wu@example.com', createdAt: '2023-01-01' },
    { id: '2', nom: 'Chen', prenom: 'Liam', dateNaissance: '1992-11-20', telephone: '0687654321', email: 'l.chen@example.com', createdAt: '2023-02-15' },
    { id: '3', nom: 'Patel', prenom: 'Sophia', dateNaissance: '1978-03-05', telephone: '0711223344', email: 's.patel@example.com', createdAt: '2023-03-10' },
  ]);

  const [appointments, setAppointments] = useState<Appointment[]>([
    { id: 'a1', patientId: '1', date: new Date().toISOString().split('T')[0], heure: '09:00', duree: 30, motif: 'Consultation Routine', status: 'prévu' },
    { id: 'a2', patientId: '2', date: new Date().toISOString().split('T')[0], heure: '10:30', duree: 45, motif: 'Suivi Post-Op', status: 'prévu' },
  ]);

  const [services, setServices] = useState<Service[]>([
    { id: 's1', nom: 'Consultation Générale', description: 'Examen de base', prixUnitaire: 25, actif: true },
    { id: 's2', nom: 'Spécialiste', description: 'Consultation experte', prixUnitaire: 50, actif: true },
    { id: 's3', nom: 'Analyse de Sang', description: 'Prélèvement', prixUnitaire: 15, actif: true },
  ]);

  const [invoices, setInvoices] = useState<Invoice[]>([]);

  const addPatient = (p: Patient) => setPatients(prev => [...prev, p]);
  const updatePatient = (p: Patient) => setPatients(prev => prev.map(item => item.id === p.id ? p : item));
  const deletePatient = (id: string) => setPatients(prev => prev.filter(p => p.id !== id));

  const addAppointment = (a: Appointment) => setAppointments(prev => [...prev, a]);
  const updateAppointment = (a: Appointment) => setAppointments(prev => prev.map(item => item.id === a.id ? a : item));

  const addService = (s: Service) => setServices(prev => [...prev, s]);
  const updateService = (s: Service) => setServices(prev => prev.map(item => item.id === s.id ? s : item));

  const addInvoice = (i: Invoice) => setInvoices(prev => [...prev, i]);
  const updateInvoice = (i: Invoice) => setInvoices(prev => prev.map(item => item.id === i.id ? i : item));

  return (
    <AppContext.Provider value={{
      patients, appointments, services, invoices,
      addPatient, updatePatient, deletePatient,
      addAppointment, updateAppointment,
      addService, updateService,
      addInvoice, updateInvoice
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
