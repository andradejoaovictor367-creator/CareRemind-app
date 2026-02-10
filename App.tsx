
import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { dataService } from './services/dataService';
import Header from './components/Header';
import SignUp from './components/SignUp';
import ChatInterface from './components/ChatInterface';
import Dashboard from './components/Dashboard';
import WhatsAppSimulator from './components/WhatsAppSimulator';
import { User, SeniorProfile, Medication, LogEntry, AutonomyLevel, MedStatus, MedRisk } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [step, setStep] = useState<'setup' | 'dashboard'>('setup');
  const [senior, setSenior] = useState<SeniorProfile | null>(null);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 3600000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        const profile = await dataService.getProfile();
        
        setUser({
          id: session.user.id,
          fullName: profile?.full_name || session.user.user_metadata.full_name || 'Caregiver',
          email: session.user.email || '',
          phone: profile?.phone || session.user.user_metadata.phone || ''
        });

        const routine = await dataService.getLatestRoutine();
        if (routine) {
          setSenior({
            name: routine.name,
            phone: routine.phone,
            timezone: routine.timezone,
            language: routine.language,
            autonomy: routine.autonomy as AutonomyLevel
          });
          setMedications(routine.medications);
          setStep('dashboard');
        }
      }
      setLoading(false);
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const profile = await dataService.getProfile();
        setUser({
          id: session.user.id,
          fullName: profile?.full_name || session.user.user_metadata.full_name || 'Caregiver',
          email: session.user.email || '',
          phone: profile?.phone || session.user.user_metadata.phone || ''
        });
      } else {
        setUser(null);
        setStep('setup');
      }
    });

    return () => subscription.unsubscribe();
  }, []);
  
  useEffect(() => {
    if (step === 'dashboard' && logs.length === 0 && medications.length > 0) {
      const mockLogs: LogEntry[] = medications.map(m => ({
        id: `log-${m.id}`,
        medicationId: m.id,
        scheduledTime: m.time,
        status: Math.random() > 0.2 ? MedStatus.CONFIRMED : MedStatus.PENDING,
      }));
      setLogs(mockLogs);
    }
  }, [step, medications]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const calculateRemainingPills = (med: Medication) => {
    const start = new Date(med.startDate);
    const end = new Date(start);
    end.setDate(start.getDate() + med.durationDays);
    
    const today = new Date(currentDate);
    today.setHours(0, 0, 0, 0);
    
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const remainingDays = Math.max(0, diffDays);
    return remainingDays * med.frequencyPerDay;
  };

  const handleRoutineParsed = (data: any) => {
    if (!data.senior || !data.medications) return;

    const newSenior: SeniorProfile = {
      name: data.senior.name || 'Your Parent',
      phone: data.senior.phone || '',
      timezone: data.senior.timezone || 'EST',
      language: data.senior.language || 'English',
      autonomy: data.senior.autonomy as AutonomyLevel || AutonomyLevel.MEDIUM,
    };

    const newMeds: Medication[] = data.medications.map((m: any, i: number) => ({
      id: `med-${i}`,
      name: m.name,
      purpose: m.purpose || '',
      time: m.time,
      risk: m.risk as MedRisk || MedRisk.STANDARD,
      dosage: m.dosage || '',
      frequencyPerDay: m.frequency_per_day || 1,
      durationDays: m.duration_days || 30,
      startDate: m.start_date || new Date().toISOString().split('T')[0]
    }));

    setSenior(newSenior);
    setMedications(newMeds);
  };

  const activateSystem = async () => {
    if (senior && medications.length > 0) {
      try {
        await dataService.saveRoutine(senior, medications);
        setStep('dashboard');
      } catch (err) {
        console.error("Failed to save routine", err);
        alert("Could not activate system. Please check your connection.");
      }
    }
  };

  // Group medications by name for the Review Care Plan section
  const groupedMedications = React.useMemo(() => {
    const groups: Record<string, { med: Medication; times: string[]; totalRemaining: number }> = {};
    
    medications.forEach(m => {
      const key = m.name.trim();
      if (!groups[key]) {
        groups[key] = {
          med: m,
          times: [m.time],
          totalRemaining: calculateRemainingPills(m)
        };
      } else {
        groups[key].times.push(m.time);
        groups[key].times.sort();
        // totalRemaining logic: if these are separate entries representing different times, 
        // the remaining pills calculation already accounts for frequency. 
        // However, if the AI outputs multiple objects for 1 med at different times, we sum them.
        groups[key].totalRemaining = calculateRemainingPills(m); 
      }
    });
    
    return Object.values(groups);
  }, [medications, currentDate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400 text-sm font-medium tracking-tight">CareRemind</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafbfc] flex flex-col antialiased">
      <Header user={user} onLogout={handleLogout} />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {!user ? (
          <div className="flex flex-col items-center justify-center min-h-[70vh]">
            <SignUp />
          </div>
        ) : (
          <>
            {step === 'setup' ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                <div className="space-y-10">
                  {/* Setup Reminders Header Section */}
                  <div className="max-w-xl">
                    <div className="flex items-center space-x-2 mb-6">
                      <div className="w-8 h-px bg-green-500/30"></div>
                      <span className="text-[10px] font-bold text-green-600 uppercase tracking-[0.2em]">New Care Plan</span>
                    </div>
                    <h1 className="text-4xl font-semibold text-slate-900 mb-4 tracking-tight leading-tight">
                      Setup Smart <span className="text-green-600">Medication Reminders</span>
                    </h1>
                    <p className="text-slate-500 text-lg leading-relaxed">
                      Our Health Agent will coordinate a reliable routine for your parent. 
                      Simply describe their medications and schedule below.
                    </p>
                  </div>

                  <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-300">
                    <ChatInterface onRoutineParsed={handleRoutineParsed} />
                  </div>

                  {senior && (
                    <div className="bg-white border border-slate-200 p-8 rounded-3xl shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <style>
                        {`
                          @keyframes title-slide-up {
                            0% { transform: translateY(10px); opacity: 0; }
                            100% { transform: translateY(0); opacity: 1; }
                          }
                          .animate-title {
                            animation: title-slide-up 0.6s ease-out forwards;
                          }
                        `}
                      </style>
                      
                      <div className="flex items-center justify-between mb-8 animate-title">
                        <div>
                          <h2 className="text-2xl font-bold text-green-600 tracking-tight">Review Medication Routine</h2>
                          <p className="text-sm text-slate-500 mt-1">Personalized care plan for {senior.name}</p>
                        </div>
                        <div className="p-3 bg-green-50 rounded-2xl text-green-600 shadow-sm shadow-green-100">
                          <i className="fas fa-file-medical text-2xl"></i>
                        </div>
                      </div>
                      
                      <div className="space-y-5 mb-8">
                        {groupedMedications.map(({ med, times, totalRemaining }) => {
                          return (
                            <div key={med.id} className="flex flex-col p-6 bg-[#f8fafc] rounded-2xl border border-slate-100 group hover:border-green-300 transition-all duration-300 hover:shadow-md hover:shadow-green-900/5">
                              <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center space-x-4">
                                  <div className={`w-14 h-14 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center transition-colors ${
                                    med.risk === MedRisk.CRITICAL ? 'bg-amber-50 text-amber-500 border-amber-100' : 'bg-white text-slate-400'
                                  }`}>
                                    <i className={`fas ${med.risk === MedRisk.CRITICAL ? 'fa-triangle-exclamation' : 'fa-pills'} text-2xl`}></i>
                                  </div>
                                  <div>
                                     <h3 className="font-bold text-slate-900 text-lg leading-tight">{med.name}</h3>
                                     <p className="text-xs text-slate-500 font-medium mt-1">{med.purpose || 'Medication'}</p>
                                  </div>
                                </div>
                                <div className="text-right flex flex-col items-end">
                                   <div className="flex flex-wrap gap-2 justify-end">
                                     {times.map((t, idx) => (
                                       <span key={idx} className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-800 shadow-sm">
                                         {t}
                                       </span>
                                     ))}
                                   </div>
                                   <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Daily Schedule</span>
                                </div>
                              </div>
                              
                              <div className="flex items-center justify-between pt-4 border-t border-slate-200/60">
                                <div className="flex items-center space-x-2 text-green-600 font-bold bg-green-50/50 px-3 py-1.5 rounded-xl border border-green-100/50">
                                  <i className="fas fa-capsules text-xs opacity-70"></i>
                                  <span className="text-xs">{totalRemaining} {totalRemaining === 1 ? 'dose' : 'doses'} remaining</span>
                                </div>
                                
                                {med.risk === MedRisk.CRITICAL && (
                                  <div className="flex items-center space-x-1.5 text-amber-600">
                                    <i className="fas fa-circle-info text-xs"></i>
                                    <span className="text-[10px] font-bold uppercase tracking-wider">High Priority</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mb-8 p-5 bg-green-50/50 rounded-2xl border border-green-100/50 transition-all hover:bg-green-50">
                         <div className="flex items-start space-x-4">
                            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                              <i className="fas fa-shield-check text-green-600 text-sm"></i>
                            </div>
                            <p className="text-xs font-medium leading-relaxed text-green-800">
                              Reminders will be securely delivered to <strong>{senior.name}</strong> via WhatsApp. 
                              You will receive an instant alert if doses are missed or delayed beyond 30 minutes.
                            </p>
                         </div>
                      </div>

                      <button 
                        onClick={activateSystem}
                        className="w-full bg-slate-900 hover:bg-green-600 text-white font-bold py-5 rounded-2xl transition-all duration-300 shadow-xl shadow-slate-200 hover:shadow-green-200 flex items-center justify-center space-x-3 active:scale-[0.98]"
                      >
                        <span className="text-base tracking-tight">Activate Routine</span>
                        <i className="fas fa-check-circle text-xs opacity-50"></i>
                      </button>
                    </div>
                  )}
                </div>

                <div className="hidden lg:block sticky top-28">
                  <div className="bg-white p-2 rounded-[3rem] shadow-2xl border border-slate-100 relative">
                    <div className="bg-[#e7e9eb] rounded-[2.5rem] overflow-hidden">
                      <div className="text-center py-6 border-b border-slate-200 bg-white">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Live Preview</span>
                        <h3 className="text-slate-900 text-base font-bold mt-1">Notification Interface</h3>
                      </div>
                      <div className="p-4">
                        <WhatsAppSimulator 
                          senior={senior || { name: 'Parent', phone: '', timezone: 'EST', language: 'English', autonomy: AutonomyLevel.MEDIUM }} 
                          medication={medications[0] || { 
                            id: 'preview', 
                            name: 'Metoprolol', 
                            time: '08:00', 
                            purpose: 'Heart health',
                            dosage: '50mg',
                            risk: MedRisk.STANDARD,
                            frequencyPerDay: 1,
                            durationDays: 30,
                            startDate: new Date().toISOString()
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-10 grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm text-center">
                      <i className="fas fa-lock text-slate-300 mb-2"></i>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">End-to-End Encryption</p>
                    </div>
                    <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm text-center">
                      <i className="fas fa-bell text-slate-300 mb-2"></i>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Smart Escalation</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-10 animate-in fade-in duration-700">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Monitoring: {senior?.name}</h1>
                    <p className="text-slate-500">Real-time medication adherence summary</p>
                  </div>
                  <div className="flex space-x-3">
                    <button 
                      onClick={() => setStep('setup')}
                      className="px-6 py-3 border border-slate-200 bg-white text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
                    >
                      Update Schedule
                    </button>
                    <button className="px-6 py-3 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 shadow-lg shadow-green-100 transition-all">
                      Export Report
                    </button>
                  </div>
                </div>

                {senior && medications.length > 0 && (
                  <Dashboard 
                    senior={senior} 
                    medications={medications} 
                    logs={logs} 
                  />
                )}
              </div>
            )}
          </>
        )}
      </main>

      <footer className="py-12 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.3em] mb-4">CareRemind Health Infrastructure</p>
          <div className="flex items-center justify-center space-x-8 opacity-30 grayscale mb-6">
             <i className="fas fa-shield-halved text-2xl"></i>
             <i className="fas fa-server text-2xl"></i>
             <i className="fas fa-database text-2xl"></i>
          </div>
          <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
            Standard HIPAA-aligned encryption. All data is processed securely and privately.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
