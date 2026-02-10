
import React from 'react';
import { Medication, SeniorProfile } from '../types';

interface WhatsAppSimulatorProps {
  senior: SeniorProfile;
  medication?: Medication;
}

const WhatsAppSimulator: React.FC<WhatsAppSimulatorProps> = ({ senior, medication }) => {
  if (!medication) return null;

  return (
    <div className="bg-[#e5ddd5] rounded-[2.5rem] overflow-hidden border-[10px] border-[#1f2937] w-full max-w-[300px] mx-auto shadow-2xl h-[520px] flex flex-col relative antialiased">
      {/* WhatsApp Branded Wallpaper - Using a CSS pattern */}
      <div className="absolute inset-0 z-0 opacity-[0.05] pointer-events-none bg-[radial-gradient(#075e54_1px,transparent_1px)] [background-size:20px_20px]"></div>

      {/* Realistic Header */}
      <div className="bg-[#075e54] text-white p-4 flex items-center space-x-3 shrink-0 relative z-10 shadow-md">
        <i className="fas fa-arrow-left text-xs opacity-70"></i>
        <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center overflow-hidden border border-white/20 shadow-sm">
          <i className="fas fa-heart-pulse text-[#075e54] text-base"></i>
        </div>
        <div>
          <h4 className="text-[13px] font-bold leading-none tracking-tight">CareRemind Assistant</h4>
          <div className="flex items-center mt-1">
             <div className="w-1.5 h-1.5 bg-[#25d366] rounded-full animate-pulse mr-1.5"></div>
             <span className="text-[10px] text-[#25d366] font-medium opacity-90">Online</span>
          </div>
        </div>
      </div>

      {/* Chat History Area */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto relative z-10">
        {/* Date Indicator */}
        <div className="flex justify-center">
           <span className="px-3 py-1 bg-[#d1d7db] text-slate-600 text-[10px] font-bold rounded-lg shadow-sm uppercase tracking-wider">Today</span>
        </div>

        {/* The Reassuring Medication Message */}
        <div className="flex justify-start">
          <div className="bg-white p-3.5 rounded-2xl rounded-tl-none shadow-sm max-w-[90%] relative border-l-4 border-[#25d366]">
            <p className="text-[12px] text-slate-800 leading-relaxed">
              Hi <strong>{senior.name}</strong>, it's your CareRemind assistant here. ☀️<br/><br/>
              Just a gentle reminder that it's time for your <strong>{medication.name}</strong> ({medication.time}).<br/><br/>
              <span className="text-slate-400 italic font-medium leading-snug">"{medication.purpose || 'To keep you healthy and strong'}"</span><br/><br/>
              Have you been able to take it yet?
            </p>
            
            <div className="flex flex-col space-y-2 mt-5">
               <button className="w-full py-2.5 bg-[#f0f2f5] hover:bg-[#e1e3e6] text-[#075e54] rounded-xl text-[11px] font-bold transition-colors flex items-center justify-center shadow-sm">
                 <i className="fas fa-check-circle mr-2 opacity-60"></i> Yes, I've taken it
               </button>
               <button className="w-full py-2.5 bg-[#f0f2f5] hover:bg-[#e1e3e6] text-slate-600 rounded-xl text-[11px] font-bold transition-colors shadow-sm">
                 Remind me in 15 min
               </button>
               <button className="w-full py-2.5 bg-[#fff1f2] hover:bg-[#ffe4e6] text-red-600 rounded-xl text-[11px] font-bold transition-colors shadow-sm">
                 I'm out of medicine
               </button>
            </div>
            
            <div className="flex justify-end items-center space-x-1 mt-3">
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">
                {medication.time}
              </span>
              <i className="fas fa-check-double text-[#34b7f1] text-[10px]"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Input area */}
      <div className="bg-[#f0f2f5] p-3 shrink-0 flex items-center space-x-3 relative z-10 border-t border-slate-200">
        <div className="flex-1 bg-white rounded-full px-4 py-2 flex items-center shadow-sm">
          <span className="text-slate-300 text-[12px] font-medium">Type a message...</span>
        </div>
        <div className="w-10 h-10 bg-[#128c7e] rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform">
          <i className="fas fa-microphone text-white text-[14px]"></i>
        </div>
      </div>
    </div>
  );
};

export default WhatsAppSimulator;
