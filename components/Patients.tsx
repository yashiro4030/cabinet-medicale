
import React, { useState } from 'react';
import { useApp } from '../store';
import { Patient, Appointment } from '../types';
// Fixed: Added 'Users' to the lucide-react icons import list
import { Search, Plus, Edit, Trash2, Calendar, FileText, ChevronRight, Users } from 'lucide-react';

const Patients: React.FC = () => {
  const { patients, appointments, addPatient, updatePatient, deletePatient, addAppointment } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isApptModalOpen, setIsApptModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  const filteredPatients = patients.filter(p => 
    `${p.nom} ${p.prenom}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSavePatient = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newPatient: Patient = {
      id: editingPatient?.id || Math.random().toString(36).substr(2, 9),
      nom: formData.get('nom') as string,
      prenom: formData.get('prenom') as string,
      dateNaissance: formData.get('dateNaissance') as string,
      telephone: formData.get('telephone') as string,
      email: formData.get('email') as string,
      adresse: formData.get('adresse') as string,
      notesMedicales: formData.get('notesMedicales') as string,
      createdAt: editingPatient?.createdAt || new Date().toISOString(),
    };

    if (editingPatient) {
      updatePatient(newPatient);
    } else {
      addPatient(newPatient);
    }
    setIsModalOpen(false);
    setEditingPatient(null);
  };

  const handleSaveAppointment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newAppt: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: selectedPatientId!,
      date: formData.get('date') as string,
      heure: formData.get('heure') as string,
      duree: Number(formData.get('duree')),
      motif: formData.get('motif') as string,
      status: 'prévu',
      commentaire: formData.get('commentaire') as string,
    };

    // Simple conflict check (basic)
    const hasConflict = appointments.some(a => a.date === newAppt.date && a.heure === newAppt.heure);
    if (hasConflict) {
      alert("Conflit d'horaire détecté !");
      return;
    }

    addAppointment(newAppt);
    setIsApptModalOpen(false);
    setSelectedPatientId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Patients & Rendez-vous</h1>
          <p className="text-slate-500">Gérez votre base de patients et leurs consultations.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher un patient..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-64 shadow-sm"
            />
          </div>
          <button 
            onClick={() => { setEditingPatient(null); setIsModalOpen(true); }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-all flex items-center gap-2 shadow-sm"
          >
            <Plus size={20} />
            Nouveau Patient
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase">
            <tr>
              <th className="px-6 py-4">Nom Complet</th>
              <th className="px-6 py-4">Téléphone / Email</th>
              <th className="px-6 py-4">Dernier RDV</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredPatients.length > 0 ? filteredPatients.map(patient => {
              const patientAppts = appointments.filter(a => a.patientId === patient.id);
              const lastAppt = patientAppts.sort((a, b) => b.date.localeCompare(a.date))[0];

              return (
                <tr key={patient.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                        {patient.nom[0]}{patient.prenom[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{patient.prenom} {patient.nom}</p>
                        <p className="text-xs text-slate-500">Né(e) le {patient.dateNaissance}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-900">{patient.telephone}</p>
                    <p className="text-xs text-slate-500">{patient.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    {lastAppt ? (
                      <div>
                        <p className="text-slate-700">{lastAppt.date}</p>
                        <p className="text-xs text-slate-400 italic">{lastAppt.motif}</p>
                      </div>
                    ) : (
                      <span className="text-slate-300">Aucun</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                     <button 
                      onClick={() => { setSelectedPatientId(patient.id); setIsApptModalOpen(true); }}
                      title="Prendre rendez-vous"
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-flex"
                    >
                      <Calendar size={18} />
                    </button>
                    <button 
                      onClick={() => { setEditingPatient(patient); setIsModalOpen(true); }}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors inline-flex"
                    >
                      <Edit size={18} />
                    </button>
                    <button 
                      onClick={() => { if(confirm('Supprimer ce patient ?')) deletePatient(patient.id); }}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors inline-flex"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              );
            }) : (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center">
                    <Users size={48} className="mb-2 opacity-20" />
                    <p>Aucun patient trouvé</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Patient Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">{editingPatient ? 'Modifier Patient' : 'Ajouter un Patient'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleSavePatient} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Prénom</label>
                  <input name="prenom" required defaultValue={editingPatient?.prenom} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nom</label>
                  <input name="nom" required defaultValue={editingPatient?.nom} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date de Naissance</label>
                  <input name="dateNaissance" type="date" required defaultValue={editingPatient?.dateNaissance} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Téléphone</label>
                  <input name="telephone" required defaultValue={editingPatient?.telephone} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input name="email" type="email" required defaultValue={editingPatient?.email} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Adresse</label>
                <textarea name="adresse" rows={2} defaultValue={editingPatient?.adresse} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notes Médicales</label>
                <textarea name="notesMedicales" rows={3} defaultValue={editingPatient?.notesMedicales} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"></textarea>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium">Annuler</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors">Sauvegarder</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Appointment Modal */}
      {isApptModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">Nouveau Rendez-vous</h2>
              <button onClick={() => setIsApptModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleSaveAppointment} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                  <input name="date" type="date" required className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Heure</label>
                  <input name="heure" type="time" required className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Durée (minutes)</label>
                <select name="duree" className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="15">15 min</option>
                  <option value="30">30 min</option>
                  <option value="45">45 min</option>
                  <option value="60">60 min</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Motif</label>
                <input name="motif" required placeholder="ex: Consultation générale" className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Commentaire</label>
                <textarea name="commentaire" rows={2} className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"></textarea>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsApptModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium">Annuler</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors">Valider</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Patients;
