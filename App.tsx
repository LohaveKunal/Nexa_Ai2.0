import React, { useState, useEffect } from 'react';
import { UserRole, AppSettings, Message, HudState, UserProfile, Theme } from './types';
import { DEFAULT_SETTINGS } from './constants';
import Login from './components/Login';
import ParticleBackground from './components/ParticleBackground';
import HUD from './components/HUD';
import ChatInterface from './components/ChatInterface';
import AdminPanel from './components/AdminPanel';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { geminiService } from './services/geminiService';
import { audioService } from './services/audioService';
import { executeAndroidIntent } from './utils/androidIntents';
import { Settings as SettingsIcon, Power } from 'lucide-react';

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [messages, setMessages] = useState<Message[]>([]);
  const [hudStatus, setHudStatus] = useState<HudState['status']>('idle');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  
  const { isListening, transcript, startListening, setTranscript } = useSpeechRecognition();
  
  // Load session
  useEffect(() => {
    const savedProfile = localStorage.getItem('nexa_profile');
    const savedSettings = localStorage.getItem('nexa_settings');
    
    if (savedProfile) {
        setUserProfile(JSON.parse(savedProfile));
    }
    if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
    }
  }, []);

  const handleLoginSuccess = (profile: UserProfile) => {
    setUserProfile(profile);
    localStorage.setItem('nexa_profile', JSON.stringify(profile));
  };

  const handleLogout = () => {
    setUserProfile(null);
    localStorage.removeItem('nexa_profile');
    setMessages([]);
    setHasGreeted(false);
    audioService.stopAudio();
  };

  // Manual Mic Start Wrapper to stop audio
  const handleStartListening = () => {
    audioService.stopAudio(); // Stop NEXA if she is speaking
    startListening();
  };

  // AUTO INTRO SYSTEM
  useEffect(() => {
    if (userProfile && !hasGreeted) {
      const runIntro = async () => {
        // Determine greeting based on time
        const hours = new Date().getHours();
        let timeGreeting = "Good Morning";
        if (hours >= 12) timeGreeting = "Good Afternoon";
        if (hours >= 17) timeGreeting = "Good Evening";

        let fullGreeting = "";

        if (userProfile.role === 'admin') {
             fullGreeting = `मैं Nexa हूँ — आपकी Personal AI Assistant, जिसे Chandan Lohave ने design किया है. ${timeGreeting}! लगता है आज आपका mood मेरे जैसा perfect है. बताइए Chandan sir, मैं आपकी किस प्रकार सहायता कर सकती हूँ?`;
        } else {
             fullGreeting = `Hi ${userProfile.name}! मैं Nexa हूँ. ${timeGreeting}! मैं आपकी friend और assistant हूँ. बताइये आज क्या help कर सकती हूँ?`;
        }

        // Generate audio FIRST (Loading state implicit if needed, but here we just wait)
        setHudStatus('speaking'); // Or 'thinking' momentarily if desired
        const audio = await geminiService.generateSpeech(fullGreeting, settings);
        
        // THEN Show Text Bubble
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          sender: 'nexa',
          text: fullGreeting,
          timestamp: Date.now()
        }]);

        // PLAY Audio
        if (audio) {
          await audioService.playPCM(audio);
        }
        setHudStatus('idle');
        setHasGreeted(true);
      };
      
      // Immediate launch
      setTimeout(runIntro, 500);
    }
  }, [userProfile, hasGreeted, settings]);

  // Process User Input
  useEffect(() => {
    if (transcript && !isListening) {
      handleUserMessage(transcript);
      setTranscript('');
    } else if (isListening) {
      setHudStatus('listening');
    } else if (hudStatus === 'listening' && !isListening) {
      setHudStatus('idle');
    }
  }, [transcript, isListening]);

  const handleUserMessage = async (text: string) => {
    if (!text.trim() || !userProfile) return;

    // Stop any existing audio immediately
    audioService.stopAudio();

    const userMsg: Message = { id: Date.now().toString(), sender: 'user', text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setHudStatus('thinking');

    // 1. Get Text Response
    const historyText = messages.map(m => `${m.sender}: ${m.text}`);
    const rawResponse = await geminiService.generateResponse(text, historyText, userProfile);
    
    // 2. Parse Actions (Intents)
    let cleanText = rawResponse;
    const actionMatch = rawResponse.match(/\[\[(.*?):(.*?)\]\]/);
    
    if (actionMatch) {
        cleanText = rawResponse.replace(/\[\[.*?\]\]/, '').trim();
    }

    // 3. IMMEDIATE FEEDBACK: Show Text Bubble NOW, don't wait for audio
    const nexaMsg: Message = { id: (Date.now()+1).toString(), sender: 'nexa', text: cleanText, timestamp: Date.now() };
    setMessages(prev => [...prev, nexaMsg]);
    setHudStatus('speaking'); // Start visual speaking indication

    // 4. PARALLEL EXECUTION: Start TTS and Intents simultaneously
    
    // Execute Intent if any (Non-blocking)
    if (actionMatch) {
        const actionType = actionMatch[1];
        const payload = actionMatch[2];
        executeAndroidIntent(actionType, payload);
    }

    // Generate & Play Audio
    const audio = await geminiService.generateSpeech(cleanText, settings);

    if (audio) {
      await audioService.playPCM(audio);
    }
    setHudStatus('idle');
  };

  if (!userProfile) {
    return (
      <>
        <ParticleBackground />
        <Login onLoginSuccess={handleLoginSuccess} />
      </>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden flex flex-col items-center justify-start text-white bg-black">
      <ParticleBackground />

      {/* Top Header */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start z-50 pointer-events-none">
        <div className="flex flex-col space-y-2 pointer-events-auto">
           {/* Decorative Top Left lines */}
           <div className="w-16 h-[1px] bg-[#29dfff]"></div>
           <div className="w-8 h-[1px] bg-[#29dfff] opacity-50"></div>
        </div>

        <div className="flex space-x-4 pointer-events-auto">
           {userProfile.role === 'admin' && (
             <button 
               onClick={() => setIsAdminOpen(true)}
               className="group relative p-2"
             >
               <div className="absolute inset-0 bg-[#29dfff] opacity-0 group-hover:opacity-20 blur-md rounded-full transition-opacity"></div>
               <SettingsIcon size={20} className="text-[#34eaff] opacity-80 group-hover:opacity-100 transition-opacity" />
             </button>
           )}
           <button 
             onClick={handleLogout}
             className="group relative p-2"
           >
             <Power size={20} className="text-red-400 opacity-60 group-hover:opacity-100 transition-opacity" />
           </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col items-center w-full max-w-md z-10 pt-16 pb-2 overflow-hidden">
        
        {/* HUD */}
        <div className="flex-shrink-0 mb-4 scale-100 transition-transform origin-center">
          <HUD status={hudStatus} rotationSpeed={settings.hudRotationSpeed} />
        </div>

        {/* Chat Area */}
        <ChatInterface 
          messages={messages} 
          status={hudStatus} 
          onStartListening={handleStartListening}
          onStopListening={() => {}} 
        />
      </div>

      {/* Admin Modal */}
      <AdminPanel 
        isOpen={isAdminOpen} 
        onClose={() => setIsAdminOpen(false)}
        settings={settings}
        onUpdateSettings={setSettings}
        onResetMemory={() => setMessages([])}
        onResetSession={handleLogout}
      />
    </div>
  );
}