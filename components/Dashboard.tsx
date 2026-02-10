
import React from 'react';
import { useApp } from '../store';
import { Users, Calendar, TrendingUp, AlertCircle, Plus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard: React.FC = () => {
  const { patients, appointments, invoices } = useApp();

  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter(a => a.date === todayStr);
  const pendingPayments = invoices.filter(i => i.status === 'non payé').length;
  const unbilledAppointments = appointments.filter(a => a.status === 'effectué' && !invoices.find(i => i.appointmentId === a.id)).length;

  const totalRevenue = invoices.reduce((acc, inv) => acc + inv.montantTotal, 0);
  const dailyRevenue = invoices
    .filter(i => i.dateFacturation === todayStr)
    .reduce((acc, inv) => acc + inv.montantTotal, 0);

  // Stats cards data
  const stats = [
    { label: 'Total Patients', value: patients.length, change: '+12%', color: 'blue', icon: Users },
    { label: 'RDV Aujourd\'hui', value: todayAppointments.length, change: '+5%', color: 'green', icon: Calendar },
    { label: 'Chiffre d\'Affaires', value: `${dailyRevenue}€`, change: '+24%', color: 'indigo', icon: TrendingUp },
    { label: 'Alertes Facturation', value: unbilledAppointments + pendingPayments, change: '-2', color: 'red', icon: AlertCircle },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bienvenue, John</h1>
          <p className="text-slate-500">Gérez vos patients et votre activité ici.</p>
        </div>
        <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-sm">
          <Plus size={20} />
          Nouveau Patient
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-sm font-medium text-slate-500 mb-1">{stat.label}</p>
                <h3 className="text-3xl font-bold text-slate-900">{stat.value}</h3>
              </div>
              <div className={`p-2 rounded-lg bg-${stat.color}-50 text-${stat.color}-600`}>
                <stat.icon size={24} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${stat.change.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                {stat.change}
              </span>
              <span className="text-xs text-slate-400">vs. mois dernier</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Appointments List */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Rendez-vous du jour</h2>
            <button className="text-blue-600 text-sm font-medium hover:underline">Voir tout</button>
          </div>
          <div className="p-0 overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase">
                <tr>
                  <th className="px-6 py-3">Patient</th>
                  <th className="px-6 py-3">Heure</th>
                  <th className="px-6 py-3">Statut</th>
                  <th className="px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {todayAppointments.length > 0 ? todayAppointments.map(appt => {
                  const patient = patients.find(p => p.id === appt.patientId);
                  return (
                    <tr key={appt.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-900">{patient?.prenom} {patient?.nom}</td>
                      <td className="px-6 py-4 text-slate-500">{appt.heure}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          appt.status === 'prévu' ? 'bg-blue-50 text-blue-600' : 
                          appt.status === 'effectué' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                        }`}>
                          {appt.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-blue-600 font-medium cursor-pointer hover:underline">Détails</td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-400">Aucun rendez-vous aujourd'hui</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notifications / Tasks */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-bold text-slate-900 mb-4">Alertes Actionables</h2>
          <div className="space-y-4">
            {unbilledAppointments > 0 && (
              <div className="flex items-start gap-4 p-4 rounded-lg bg-orange-50 border border-orange-100">
                <AlertCircle className="text-orange-500 shrink-0" size={20} />
                <div>
                  <p className="text-sm font-semibold text-orange-900">{unbilledAppointments} RDV à facturer</p>
                  <p className="text-xs text-orange-700">Ces actes ont été effectués mais aucune facture n'est générée.</p>
                </div>
              </div>
            )}
            {pendingPayments > 0 && (
              <div className="flex items-start gap-4 p-4 rounded-lg bg-red-50 border border-red-100">
                <AlertCircle className="text-red-500 shrink-0" size={20} />
                <div>
                  <p className="text-sm font-semibold text-red-900">{pendingPayments} Factures impayées</p>
                  <p className="text-xs text-red-700">Relances nécessaires pour régularisation.</p>
                </div>
              </div>
            )}
            {unbilledAppointments === 0 && pendingPayments === 0 && (
              <p className="text-slate-400 text-sm italic">Tout est à jour !</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
