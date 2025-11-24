
import React, { useState } from 'react';
import { UserRole, UserProfile } from '../types';
import { ADMIN_CREDENTIALS } from '../constants';
import { audioService } from '../services/audioService';
import { Lock, User, Smartphone, KeyRound, ShieldCheck } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (profile: UserProfile) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [activeTab, setActiveTab] = useState<'admin' | 'user'>('admin');
  
  // Admin State
  const [adminId, setAdminId] = useState('');
  const [adminPass, setAdminPass] = useState('');

  // User State
  const [userName, setUserName] = useState('');
  const [userMobile, setUserMobile] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  const playSound = async (type: 'success' | 'error' | 'click') => {
    if (type === 'success') await audioService.playTone(850, 200, 0.8);
    if (type === 'error') await audioService.playTone(150, 300, 0.5);
    if (type === 'click') await audioService.playTone(600, 50, 0.2);
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);
    if (adminId === ADMIN_CREDENTIALS.id && adminPass === ADMIN_CREDENTIALS.password) {
      setSuccess(true);
      playSound('success');
      setTimeout(() => {
        onLoginSuccess({ name: 'Chandan', mobile: 'N/A', role: 'admin' });
      }, 1500);
    } else {
      setError(true);
      playSound('error');
      setTimeout(() => setError(false), 500);
    }
  };

  const handleUserSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (userName.length > 2 && userMobile.length >= 10) {
        setOtpSent(true);
        playSound('click');
    } else {
        setError(true);
        playSound('error');
        setTimeout(() => setError(false), 500);
    }
  };

  const handleUserVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length === 4) { // Any 4 digit OTP works for demo
        setSuccess(true);
        playSound('success');
        setTimeout(() => {
            onLoginSuccess({ name: userName, mobile: userMobile, role: 'user' });
        }, 1500);
    } else {
        setError(true);
        playSound('error');
        setTimeout(() => setError(false), 500);
    }
  };

  return (
    <div className="relative w-full h-screen flex items-center justify-center z-50 px-4">
      <div className={`w-full max-w-md bg-black/80 backdrop-blur-xl border rounded-lg p-8 transition-all duration-300 ${error ? 'border-red-500 shadow-[0_0_20px_rgba(255,0,0,0.5)] animate-shake' : success ? 'border-green-400 shadow-[0_0_30px_rgba(0,255,0,0.5)] scale-105' : 'border-cyan-500 shadow-[0_0_20px_rgba(0,240,255,0.2)]'}`}>
        
        <div className="text-center mb-8">
          <h1 className="font-hud text-4xl text-cyan-400 tracking-[0.2em] mb-2 neon-text">NEXA</h1>
          <div className="h-[1px] w-32 bg-gradient-to-r from-transparent via-cyan-500 to-transparent mx-auto"></div>
          <p className="text-cyan-700 text-[10px] mt-2 tracking-widest uppercase">Identity Verification Protocol</p>
        </div>

        {/* Tabs */}
        {!success && (
            <div className="flex mb-8 border-b border-cyan-900/50">
            <button 
                onClick={() => { setActiveTab('admin'); setError(false); setOtpSent(false); }}
                className={`flex-1 py-3 text-sm font-mono tracking-wider transition-colors flex items-center justify-center space-x-2 ${activeTab === 'admin' ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-900/20' : 'text-gray-600 hover:text-cyan-200'}`}
            >
                <ShieldCheck size={16} />
                <span>ADMIN</span>
            </button>
            <button 
                onClick={() => { setActiveTab('user'); setError(false); setOtpSent(false); }}
                className={`flex-1 py-3 text-sm font-mono tracking-wider transition-colors flex items-center justify-center space-x-2 ${activeTab === 'user' ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-900/20' : 'text-gray-600 hover:text-cyan-200'}`}
            >
                <User size={16} />
                <span>USER</span>
            </button>
            </div>
        )}

        {activeTab === 'admin' ? (
            <form onSubmit={handleAdminLogin} className="space-y-5">
            <div className="relative group">
                <User className="absolute left-3 top-3 text-cyan-700" size={20} />
                <input 
                type="text" 
                placeholder="ADMIN ID" 
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
                disabled={success}
                className="w-full bg-black/40 border border-cyan-900/50 rounded py-3 pl-10 pr-4 text-cyan-100 focus:border-cyan-400 focus:bg-black/60 outline-none transition-all"
                />
            </div>
            <div className="relative group">
                <Lock className="absolute left-3 top-3 text-cyan-700" size={20} />
                <input 
                type="password" 
                placeholder="ACCESS CODE" 
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                disabled={success}
                className="w-full bg-black/40 border border-cyan-900/50 rounded py-3 pl-10 pr-4 text-cyan-100 focus:border-cyan-400 focus:bg-black/60 outline-none transition-all"
                />
            </div>
            <button 
                type="submit"
                disabled={success}
                className={`w-full py-4 mt-2 font-hud tracking-widest text-sm border transition-all duration-300 ${success ? 'bg-green-500/20 border-green-400 text-green-400' : 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500 hover:text-black'}`}
            >
                {success ? 'ACCESS GRANTED' : 'INITIATE SYSTEM'}
            </button>
            </form>
        ) : (
            <form onSubmit={otpSent ? handleUserVerifyOtp : handleUserSendOtp} className="space-y-5">
                {!otpSent ? (
                    <>
                        <div className="relative group">
                            <User className="absolute left-3 top-3 text-cyan-700" size={20} />
                            <input 
                                type="text" 
                                placeholder="FULL NAME" 
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                className="w-full bg-black/40 border border-cyan-900/50 rounded py-3 pl-10 pr-4 text-cyan-100 focus:border-cyan-400 focus:bg-black/60 outline-none transition-all"
                            />
                        </div>
                        <div className="relative group">
                            <Smartphone className="absolute left-3 top-3 text-cyan-700" size={20} />
                            <input 
                                type="tel" 
                                placeholder="MOBILE NUMBER" 
                                value={userMobile}
                                onChange={(e) => setUserMobile(e.target.value)}
                                className="w-full bg-black/40 border border-cyan-900/50 rounded py-3 pl-10 pr-4 text-cyan-100 focus:border-cyan-400 focus:bg-black/60 outline-none transition-all"
                            />
                        </div>
                        <button 
                            type="submit"
                            className="w-full py-4 mt-2 font-hud tracking-widest text-sm border bg-cyan-500/10 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500 hover:text-black transition-all"
                        >
                            REQUEST OTP
                        </button>
                    </>
                ) : (
                    <>
                        <div className="text-center text-gray-400 text-xs mb-2">
                            OTP Sent to {userMobile}
                        </div>
                         <div className="relative group">
                            <KeyRound className="absolute left-3 top-3 text-cyan-700" size={20} />
                            <input 
                                type="text" 
                                placeholder="ENTER 4-DIGIT OTP" 
                                maxLength={4}
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                disabled={success}
                                className="w-full bg-black/40 border border-cyan-900/50 rounded py-3 pl-10 pr-4 text-cyan-100 focus:border-cyan-400 focus:bg-black/60 outline-none transition-all tracking-[0.5em] text-center"
                            />
                        </div>
                        <button 
                            type="submit"
                            disabled={success}
                            className={`w-full py-4 mt-2 font-hud tracking-widest text-sm border transition-all duration-300 ${success ? 'bg-green-500/20 border-green-400 text-green-400' : 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500 hover:text-black'}`}
                        >
                            {success ? 'VERIFIED' : 'VERIFY & ENTER'}
                        </button>
                    </>
                )}
            </form>
        )}
      </div>
    </div>
  );
};

export default Login;
