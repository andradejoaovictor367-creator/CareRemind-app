
import React from 'react';
import { User } from '../types';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <i className="fas fa-heartbeat text-white"></i>
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">CareRemind</span>
          </div>
          
          {user && (
            <div className="flex items-center space-x-6">
              <div className="hidden sm:flex items-center space-x-2">
                <div className="p-2 bg-green-50 rounded-full">
                  <i className="fas fa-shield-alt text-green-600 text-xs"></i>
                </div>
                <span className="text-[10px] font-bold text-green-700 uppercase tracking-widest">Secure Mode</span>
              </div>
              
              <div className="flex items-center space-x-3 pl-6 border-l border-slate-100">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-semibold text-slate-900 leading-none">{user.fullName}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Caregiver Account</p>
                </div>
                <button 
                  onClick={onLogout}
                  className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-500 hover:border-red-100 hover:bg-red-50 transition-all"
                  title="Logout"
                >
                  <i className="fas fa-sign-out-alt text-sm"></i>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
