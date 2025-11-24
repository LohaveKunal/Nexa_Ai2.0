
import React, { useEffect, useRef, useState } from 'react';
import { Mic } from 'lucide-react';
import { Message, HudState } from '../types';

interface ChatInterfaceProps {
  messages: Message[];
  status: HudState['status'];
  onStartListening: () => void;
  onStopListening: () => void; 
}

// Typewriter Hook for individual messages
const TypewriterText: React.FC<{ text: string; onComplete?: () => void }> = ({ text, onComplete }) => {
  const [displayedText, setDisplayedText] = useState('');
  
  useEffect(() => {
    let index = 0;
    if (index < text.length) {
      const interval = setInterval(() => {
        setDisplayedText((prev) => prev + text.charAt(index));
        index++;
        if (index === text.length) {
          clearInterval(interval);
          if (onComplete) onComplete();
        }
      }, 20); // Slightly slower for better effect
      return () => clearInterval(interval);
    } else {
        // If text is empty or already there
        setDisplayedText(text);
    }
  }, [text]);

  return (
    <span>
        {displayedText}
        <span className="inline-block w-[1.5px] h-[1em] bg-[#29dfff] ml-1 align-middle animate-cursor-blink"></span>
    </span>
  );
};

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, status, onStartListening }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isListening = status === 'listening';

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, status]);

  return (
    <div className="w-full max-w-md mx-auto flex flex-col flex-1 relative z-10 min-h-0 pb-4">
      
      {/* Transcript Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-2 space-y-3 scrollbar-hide mb-2"
        style={{ maskImage: 'linear-gradient(to bottom, transparent 0%, black 5%, black 95%, transparent 100%)' }}
      >
        {messages.map((msg, index) => {
          const isLastMessage = index === messages.length - 1;
          const isNexa = msg.sender === 'nexa';

          return (
            <div 
              key={msg.id}
              className={`flex flex-col ${isNexa ? 'items-start' : 'items-end'}`}
            >
              {/* Message Bubble */}
              {isNexa ? (
                <div className="flex flex-col items-start max-w-[85%]">
                    {/* Tag */}
                    <span className="text-[#29dfff] text-[8px] font-mono tracking-widest mb-0.5 shadow-[0_0_5px_rgba(41,223,255,0.4)] ml-1">
                        NEXA_AI
                    </span>
                    
                    {/* Glass Container */}
                    <div 
                        className="relative p-2.5 rounded-lg rounded-tl-none border border-[#29dfff] shadow-[0_0_8px_rgba(41,223,255,0.1)] backdrop-blur-md"
                        style={{ backgroundColor: 'rgba(10, 15, 25, 0.85)' }}
                    >
                        <p className="font-mono text-[#eafaff] text-[11px] leading-relaxed tracking-wide shadow-black drop-shadow-md">
                             {isLastMessage ? <TypewriterText text={msg.text} /> : msg.text}
                        </p>
                    </div>
                </div>
              ) : (
                <div className="flex flex-col items-end max-w-[80%] opacity-80">
                     <span className="text-gray-500 text-[8px] font-mono tracking-widest mb-0.5 mr-1">YOU</span>
                     <div className="bg-[#1a1f24]/80 border border-gray-700/50 p-2 px-3 rounded-lg rounded-tr-none text-gray-300 font-mono text-[11px]">
                        {msg.text}
                     </div>
                </div>
              )}
            </div>
          );
        })}
        
        {/* Thinking Indicator */}
        {status === 'thinking' && (
            <div className="flex flex-col items-start animate-pulse">
                <span className="text-[#ffeb3b] text-[8px] font-mono tracking-widest mb-0.5 ml-1">PROCESSING</span>
                <div className="bg-[#0a1014]/90 border border-[#ffeb3b]/50 p-2 rounded-xl rounded-tl-none flex space-x-1">
                    <div className="w-1 h-1 bg-[#ffeb3b] rounded-full animate-bounce" style={{ animationDelay: '0s'}}></div>
                    <div className="w-1 h-1 bg-[#ffeb3b] rounded-full animate-bounce" style={{ animationDelay: '0.2s'}}></div>
                    <div className="w-1 h-1 bg-[#ffeb3b] rounded-full animate-bounce" style={{ animationDelay: '0.4s'}}></div>
                </div>
            </div>
        )}
      </div>

      {/* Mic Button Area */}
      <div className="flex flex-col items-center justify-center w-full mt-auto">
        
        {/* Mic Button */}
        <div className="relative group">
           {/* Glow Effect */}
           <div 
             className={`
                absolute inset-0 rounded-full blur-lg opacity-20 group-hover:opacity-40 transition-all duration-300
                ${isListening ? 'bg-[#ff2a2a] animate-pulse opacity-50' : 'bg-[#29dfff]'}
             `}
           ></div>
           
           <button
            onClick={onStartListening}
            className={`
              relative flex items-center justify-center w-14 h-14 rounded-full border-[1.5px] transition-all duration-300 z-10
              ${isListening 
                ? 'bg-[#ff2a2a]/10 border-[#ff2a2a] shadow-[0_0_25px_rgba(255,42,42,0.5)] scale-110' 
                : 'bg-black border-[#29dfff] shadow-[0_0_15px_rgba(41,223,255,0.2)] hover:shadow-[0_0_20px_rgba(41,223,255,0.4)]'
              }
            `}
          >
            {/* Inner Ring/Highlight */}
            <div className={`absolute inset-0.5 border rounded-full ${isListening ? 'border-red-400/20' : 'border-white/10'}`}></div>
            
            <Mic className={`w-5 h-5 transition-colors duration-300 ${isListening ? 'text-[#ff2a2a] animate-pulse' : 'text-[#29dfff]'}`} />
          </button>
        </div>
        
        <p 
            className={`mt-3 text-[9px] tracking-[0.3em] uppercase opacity-70 font-mono transition-colors duration-300 ${isListening ? 'text-[#ff2a2a]' : 'text-[#23dfff]'}`}
        >
            {isListening ? 'LISTENING...' : 'TAP'}
        </p>

      </div>
    </div>
  );
};

export default ChatInterface;
