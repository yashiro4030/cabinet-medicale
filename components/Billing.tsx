
import React, { useState } from 'react';
import { useApp } from '../store';
import { Service, Invoice, InvoiceLine, Appointment } from '../types';
import { Plus, Tag, Receipt, CheckCircle, Clock, Filter, Printer } from 'lucide-react';

const Billing: React.FC = () => {
  const { services, appointments, patients, invoices, addService, updateService, addInvoice, updateInvoice, updateAppointment } = useApp();
  const [activeTab, setActiveTab] = useState<'invoices' | 'services'>('invoices');
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [selectedApptId, setSelectedApptId] = useState<string>('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  // Filtering appointments that are 'effectué' but not yet invoiced
  const billableAppointments = appointments.filter(a => 
    a.status === 'effectué' && !invoices.some(i => i.appointmentId === a.id)
  );

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApptId || selectedServices.length === 0) return;

    const appt = appointments.find(a => a.id === selectedApptId)!;
    const lines: InvoiceLine[] = selectedServices.map(sid => {
      const s = services.find(srv => srv.id === sid)!;
      return {
        serviceId: sid,
        quantite: 1,
        prixUnitaire: s.prixUnitaire,
        sousTotal: s.prixUnitaire
      };
    });

    const total = lines.reduce((acc, l) => acc + l.sousTotal, 0);

    const newInvoice: Invoice = {
      id: `INV-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      patientId: appt.patientId,
      appointmentId: appt.id,
      dateFacturation: new Date().toISOString().split('T')[0],
      montantTotal: total,
      status: 'non payé',
      lignes: lines
    };

    addInvoice(newInvoice);
    setIsInvoiceModalOpen(false);
    setSelectedApptId('');
    setSelectedServices([]);
  };

  const markAsPaid = (inv: Invoice) => {
    updateInvoice({ ...inv, status: 'payé', moyenPaiement: 'carte' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Services & Facturation</h1>
          <p className="text-slate-500">Gérez vos prestations et encaissez vos honoraires.</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-1 flex shadow-sm">
          <button 
            onClick={() => setActiveTab('invoices')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'invoices' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            Factures
          </button>
          <button 
            onClick={() => setActiveTab('services')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'services' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            Catalogue Actes
          </button>
        </div>
      </div>

      {activeTab === 'invoices' ? (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Historique des factures</h2>
            <button 
              onClick={() => setIsInvoiceModalOpen(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-all flex items-center gap-2 shadow-sm"
            >
              <Plus size={20} />
              Générer Facture
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase">
                <tr>
                  <th className="px-6 py-4">Réf / Date</th>
                  <th className="px-6 py-4">Patient</th>
                  <th className="px-6 py-4">Montant</th>
                  <th className="px-6 py-4">Statut</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {invoices.length > 0 ? invoices.map(inv => {
                  const patient = patients.find(p => p.id === inv.patientId);
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">{inv.id}</p>
                        <p className="text-xs text-slate-500">{inv.dateFacturation}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-800">{patient?.prenom} {patient?.nom}</p>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-900">{inv.montantTotal}€</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                          inv.status === 'payé' ? 'bg-green-50 text-green-600' : 
                          inv.status === 'partiellement payé' ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {inv.status !== 'payé' && (
                          <button 
                            onClick={() => markAsPaid(inv)}
                            className="text-green-600 hover:bg-green-50 px-2 py-1 rounded text-xs font-bold border border-green-200"
                          >
                            Régler
                          </button>
                        )}
                        <button className="text-slate-400 hover:text-blue-600 p-2">
                          <Printer size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">Aucune facture émise</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Catalogue des Actes</h2>
            <button 
              onClick={() => setIsServiceModalOpen(true)}
              className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-semibold hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
            >
              <Plus size={20} />
              Nouveau Service
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map(service => (
              <div key={service.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 transition-all relative group">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <Tag size={20} />
                  </div>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${service.actif ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                    {service.actif ? 'Actif' : 'Inactif'}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 mb-1">{service.nom}</h3>
                <p className="text-sm text-slate-500 mb-4 h-10 overflow-hidden text-ellipsis line-clamp-2">{service.description}</p>
                <div className="flex items-center justify-between border-t border-slate-50 pt-4">
                   <p className="text-2xl font-black text-slate-900">{service.prixUnitaire}€</p>
                   <button className="text-blue-600 text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity">Modifier</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {isInvoiceModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900">Générer une Facture</h2>
              <button onClick={() => setIsInvoiceModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleCreateInvoice} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">1. Sélectionner le RDV effectué</label>
                {billableAppointments.length > 0 ? (
                  <select 
                    required 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedApptId}
                    onChange={(e) => setSelectedApptId(e.target.value)}
                  >
                    <option value="">-- Choisir un rendez-vous --</option>
                    {billableAppointments.map(appt => {
                      const p = patients.find(pat => pat.id === appt.patientId);
                      return (
                        <option key={appt.id} value={appt.id}>{p?.prenom} {p?.nom} - {appt.date} ({appt.motif})</option>
                      );
                    })}
                  </select>
                ) : (
                  <div className="p-4 bg-orange-50 text-orange-700 rounded-lg text-sm border border-orange-100">
                    Aucun rendez-vous "effectué" n'est en attente de facturation.
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">2. Actes à facturer</label>
                <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-2">
                  {services.filter(s => s.actif).map(service => (
                    <label key={service.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 rounded text-blue-600" 
                          checked={selectedServices.includes(service.id)}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedServices([...selectedServices, service.id]);
                            else setSelectedServices(selectedServices.filter(id => id !== service.id));
                          }}
                        />
                        <span className="text-sm font-medium">{service.nom}</span>
                      </div>
                      <span className="text-sm font-bold">{service.prixUnitaire}€</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 p-4 rounded-xl text-white flex justify-between items-center">
                <span className="font-medium">Total Estimé</span>
                <span className="text-2xl font-black">
                  {selectedServices.reduce((acc, sid) => acc + (services.find(s => s.id === sid)?.prixUnitaire || 0), 0)}€
                </span>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={() => setIsInvoiceModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium">Annuler</button>
                <button 
                  type="submit" 
                  disabled={!selectedApptId || selectedServices.length === 0}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                >
                  Finaliser & Éditer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Simple Service Modal placeholder */}
      {isServiceModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
              <h2 className="text-xl font-bold mb-4">Nouvel Acte Médical</h2>
              <div className="space-y-4">
                 <input placeholder="Nom de l'acte" className="w-full p-2 border border-slate-200 rounded" />
                 <input placeholder="Prix" type="number" className="w-full p-2 border border-slate-200 rounded" />
                 <textarea placeholder="Description" className="w-full p-2 border border-slate-200 rounded"></textarea>
                 <div className="flex justify-end gap-2">
                    <button onClick={() => setIsServiceModalOpen(false)} className="px-4 py-2">Annuler</button>
                    <button onClick={() => setIsServiceModalOpen(false)} className="bg-blue-600 text-white px-4 py-2 rounded">Créer</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Billing;
