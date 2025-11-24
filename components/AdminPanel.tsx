import React, { useState } from 'react';
import { X, Save, RefreshCw, Trash2, Shield, Activity, Monitor } from 'lucide-react';
import { AppSettings } from '../types';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (s: AppSettings) => void;
  onResetMemory: () => void;
  onResetSession: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  isOpen, onClose, settings, onUpdateSettings, onResetMemory, onResetSession 
}) => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdateSettings(localSettings);
    // Ideally show a toast here
  };

  const tabs = [
    { name: 'General', icon: <Monitor size={16} /> },
    { name: 'Visuals', icon: <Activity size={16} /> },
    { name: 'System', icon: <Shield size={16} /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-[#050b14] border border-cyan-500/50 rounded-lg shadow-[0_0_50px_rgba(0,240,255,0.2)] overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-cyan-900/50 bg-cyan-950/20">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
            <h2 className="font-hud text-xl text-cyan-400 tracking-wider">ADMIN // CONFIG</h2>
          </div>
          <button onClick={onClose} className="text-cyan-600 hover:text-cyan-400 transition-colors">
            <X />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-48 border-r border-cyan-900/30 bg-black/40">
            {tabs.map((tab, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab(idx)}
                className={`w-full flex items-center space-x-3 px-4 py-4 text-left transition-all ${
                  activeTab === idx 
                    ? 'bg-cyan-900/30 text-cyan-400 border-r-2 border-cyan-400' 
                    : 'text-gray-500 hover:text-cyan-200 hover:bg-cyan-900/10'
                }`}
              >
                {tab.icon}
                <span className="font-mono text-sm">{tab.name}</span>
              </button>
            ))}
          </div>

          {/* Tab Panels */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6">
            {activeTab === 0 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-cyan-600 text-xs font-mono mb-2 uppercase">Startup Intro Text</label>
                  <textarea 
                    value={localSettings.introText}
                    onChange={(e) => setLocalSettings({...localSettings, introText: e.target.value})}
                    className="w-full bg-black/50 border border-cyan-900 rounded p-3 text-cyan-100 text-sm focus:border-cyan-400 outline-none min-h-[100px]"
                  />
                </div>
                <div>
                  <label className="block text-cyan-600 text-xs font-mono mb-2 uppercase">User Password</label>
                  <input 
                    type="text"
                    value={localSettings.userPassword}
                    onChange={(e) => setLocalSettings({...localSettings, userPassword: e.target.value})}
                    className="w-full bg-black/50 border border-cyan-900 rounded p-3 text-cyan-100 text-sm focus:border-cyan-400 outline-none"
                  />
                </div>
              </div>
            )}

            {activeTab === 1 && (
              <div className="space-y-6">
                 <div className="flex items-center justify-between">
                  <span className="text-cyan-100 text-sm">Enable Animations</span>
                  <button 
                    onClick={() => setLocalSettings({...localSettings, animationsEnabled: !localSettings.animationsEnabled})}
                    className={`w-12 h-6 rounded-full flex items-center p-1 transition-colors ${localSettings.animationsEnabled ? 'bg-cyan-600' : 'bg-gray-800'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform ${localSettings.animationsEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                  </button>
                </div>

                <div>
                  <label className="block text-cyan-600 text-xs font-mono mb-2 uppercase">HUD Rotation Speed ({localSettings.hudRotationSpeed}s)</label>
                  <input 
                    type="range" min="2" max="60" step="1"
                    value={localSettings.hudRotationSpeed}
                    onChange={(e) => setLocalSettings({...localSettings, hudRotationSpeed: Number(e.target.value)})}
                    className="w-full h-1 bg-cyan-900 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:rounded-full"
                  />
                </div>
              </div>
            )}

             {activeTab === 2 && (
              <div className="space-y-6">
                 <div className="grid grid-cols-2 gap-4">
                   <button 
                    onClick={onResetMemory}
                    className="flex flex-col items-center justify-center p-4 border border-red-900/50 bg-red-950/10 rounded hover:bg-red-900/20 text-red-400 transition-colors group"
                   >
                     <Trash2 className="mb-2 group-hover:scale-110 transition-transform" />
                     <span className="text-xs font-mono">CLEAR MEMORY</span>
                   </button>
                   <button 
                    onClick={onResetSession}
                    className="flex flex-col items-center justify-center p-4 border border-yellow-900/50 bg-yellow-950/10 rounded hover:bg-yellow-900/20 text-yellow-400 transition-colors group"
                   >
                     <RefreshCw className="mb-2 group-hover:rotate-180 transition-transform duration-500" />
                     <span className="text-xs font-mono">RESET SESSION</span>
                   </button>
                 </div>
                 
                 <div className="p-3 border border-cyan-900/30 rounded bg-cyan-950/10">
                   <h4 className="text-xs text-cyan-600 mb-2 font-mono">SYSTEM STATUS</h4>
                   <div className="flex items-center space-x-2 text-xs text-green-400">
                     <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                     <span>ONLINE // STABLE</span>
                   </div>
                   <div className="mt-2 text-[10px] text-gray-500 font-mono">
                     SESSION ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}
                   </div>
                 </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-cyan-900/30 flex justify-end">
          <button 
            onClick={handleSave}
            className="flex items-center space-x-2 bg-cyan-600 hover:bg-cyan-500 text-black px-6 py-2 rounded font-bold transition-colors font-hud text-sm"
          >
            <Save size={16} />
            <span>SAVE CONFIG</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;