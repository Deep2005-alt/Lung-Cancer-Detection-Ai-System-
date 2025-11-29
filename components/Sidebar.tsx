
import React from 'react';
import { Settings, Activity, Users, LayoutDashboard, LogOut, Microscope, Cpu } from 'lucide-react';
import { ModelType, User } from '../types';

interface SidebarProps {
  modelType: ModelType;
  setModelType: (type: ModelType) => void;
  threshold: number;
  setThreshold: (val: number) => void;
  user: User | null;
  currentView: 'analysis' | 'dashboard';
  setCurrentView: (view: 'analysis' | 'dashboard') => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  modelType, 
  setModelType, 
  threshold, 
  setThreshold, 
  user,
  currentView,
  setCurrentView,
  onLogout
}) => {
  return (
    <div className="w-full lg:w-72 bg-gradient-to-b from-gray-900 to-gray-800 text-white min-h-screen flex flex-col shadow-2xl z-20 sticky top-0 h-screen">
      {/* Brand */}
      <div className="p-6 pb-2 text-center">
        <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
           <Activity className="text-blue-400" /> MedScan AI
        </h1>
        <div className="h-0.5 w-12 bg-blue-500 mx-auto mt-4 rounded-full opacity-50"></div>
      </div>

      {/* User Profile */}
      <div className="px-6 py-6">
        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/10">
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold shadow-lg shadow-blue-500/30">
            {user?.name.charAt(0) || 'D'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate text-white">Dr. {user?.name}</p>
            <p className="text-xs text-blue-300 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="px-4 mb-8">
        <h3 className="text-gray-500 text-xs font-bold uppercase px-2 mb-3 tracking-wider">Menu</h3>
        <div className="space-y-1">
          <button 
            onClick={() => setCurrentView('analysis')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              currentView === 'analysis' 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Microscope size={18} />
            New Analysis
          </button>
          <button 
            onClick={() => setCurrentView('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              currentView === 'dashboard' 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <LayoutDashboard size={18} />
            Patient Records
          </button>
        </div>
      </div>

      {/* Settings (Only show in Analysis view) */}
      {currentView === 'analysis' && (
        <div className="px-4 mb-6 animate-fade-in">
          <h3 className="text-gray-500 text-xs font-bold uppercase px-2 mb-3 tracking-wider flex items-center gap-2">
            <Settings size={14} /> Configuration
          </h3>
          
          <div className="bg-gray-800/50 rounded-xl p-4 border border-white/5 space-y-5">
            <div>
              <label className="text-xs text-gray-400 mb-2 block font-medium">Model Architecture</label>
              <div className="flex bg-gray-900 rounded-lg p-1">
                <button
                  onClick={() => setModelType(ModelType.DEEP_LEARNING)}
                  className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wide rounded-md transition-all ${
                    modelType === ModelType.DEEP_LEARNING ? 'bg-blue-500 text-white' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  Deep Learn
                </button>
                <button
                  onClick={() => setModelType(ModelType.SMART_CV)}
                  className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wide rounded-md transition-all ${
                    modelType === ModelType.SMART_CV ? 'bg-blue-500 text-white' : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  Smart CV
                </button>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-gray-400">Sensitivity</span>
                <span className="text-blue-400 font-bold">{threshold.toFixed(2)}</span>
              </div>
              <input 
                type="range" 
                min="0.1" 
                max="0.9" 
                step="0.05"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
            
             <div className="pt-2 border-t border-white/5">
                <div className="flex items-center gap-2">
                  <Cpu size={14} className="text-green-400" />
                  <span className="text-xs text-green-400 font-medium">System Online</span>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Footer / Logout */}
      <div className="mt-auto p-4 border-t border-white/5">
        <button 
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all text-sm font-medium"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
