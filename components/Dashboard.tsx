
import React from 'react';
import { SeniorProfile, Medication, LogEntry, MedStatus, MedRisk } from '../types';

interface DashboardProps {
  senior: SeniorProfile;
  medications: Medication[];
  logs: LogEntry[];
}

const Dashboard: React.FC<DashboardProps> = ({ senior, medications, logs }) => {
  const adherence = logs.length > 0 
    ? Math.round((logs.filter(l => l.status === MedStatus.CONFIRMED).length / logs.length) * 100)
    : 100;

  const getStatusColor = (status: MedStatus) => {
    switch (status) {
      case MedStatus.CONFIRMED: return 'bg-green-100 text-green-700 border-green-200';
      case MedStatus.MISSED: return 'bg-red-100 text-red-700 border-red-200';
      case MedStatus.DELAYED: return 'bg-amber-100 text-amber-700 border-amber-200';
      case MedStatus.PENDING: return 'bg-slate-100 text-slate-600 border-slate-200';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Adherence Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-sm font-medium">Daily Adherence</span>
            <div className="p-2 bg-green-50 rounded-lg">
              <i className="fas fa-chart-line text-green-600"></i>
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-slate-900">{adherence}%</span>
            <span className="text-xs text-green-600 font-medium">+2% from yesterday</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-sm font-medium">Missed Doses</span>
            <div className="p-2 bg-red-50 rounded-lg">
              <i className="fas fa-exclamation-triangle text-red-600"></i>
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-slate-900">
              {logs.filter(l => l.status === MedStatus.MISSED).length}
            </span>
            <span className="text-xs text-slate-400 font-medium">Last 24 hours</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-sm font-medium">Alert Level</span>
            <div className="p-2 bg-blue-50 rounded-lg">
              <i className="fas fa-shield-alt text-blue-600"></i>
            </div>
          </div>
          <div className="flex items-center space-x-2">
             <div className="w-3 h-3 bg-green-500 rounded-full"></div>
             <span className="text-lg font-semibold text-slate-800 uppercase tracking-wider">ALL CLEAR</span>
          </div>
        </div>
      </div>

      {/* Today's Timeline */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <h3 className="font-semibold text-slate-800">Activity for {senior.name}</h3>
          <span className="text-sm text-slate-500">{new Date().toLocaleDateString()}</span>
        </div>
        <div className="divide-y divide-slate-100">
          {medications.sort((a, b) => a.time.localeCompare(b.time)).map((med) => {
            const log = logs.find(l => l.medicationId === med.id);
            const status = log ? log.status : MedStatus.PENDING;
            
            return (
              <div key={med.id} className="px-6 py-4 flex items-center justify-between group hover:bg-slate-50 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    med.risk === MedRisk.CRITICAL ? 'bg-amber-100' : 'bg-slate-100'
                  }`}>
                    <span className="text-xs font-bold text-slate-600">{med.time}</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-900">{med.name}</h4>
                    <p className="text-xs text-slate-500">{med.purpose || 'Medication'}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-6">
                  <div className={`px-3 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(status)}`}>
                    {status}
                  </div>
                  {med.risk === MedRisk.CRITICAL && (
                    <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest hidden sm:block">Critical</span>
                  )}
                  <button className="text-slate-300 hover:text-slate-500">
                    <i className="fas fa-chevron-right"></i>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
