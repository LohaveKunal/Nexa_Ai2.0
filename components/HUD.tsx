
import React from 'react';
import { HudState } from '../types';

interface HUDProps {
  status: HudState['status'];
  rotationSpeed: number; // seconds
}

const HUD: React.FC<HUDProps> = ({ status, rotationSpeed }) => {
  const isSpeaking = status === 'speaking';
  
  // Determine Colors based on Status
  let primaryColor = '#29dfff'; // Default Cyan
  let secondaryColor = '#23dfff';
  let glowColor = '29, 223, 255'; // RGB for opacity handling

  if (status === 'listening') {
    primaryColor = '#ff2a2a'; // Neon Red
    secondaryColor = '#d92020';
    glowColor = '255, 42, 42';
  } else if (status === 'thinking') {
    primaryColor = '#ffeb3b'; // Neon Yellow
    secondaryColor = '#fdd835';
    glowColor = '255, 235, 59';
  }

  // Scale down dimensions (now 140px)
  return (
    <div className="relative w-[140px] h-[140px] flex items-center justify-center pointer-events-none select-none transition-colors duration-500">
      
      {/* Global Glow */}
      <div 
        className={`absolute inset-0 rounded-full blur-2xl transition-all duration-500 ${isSpeaking ? 'animate-pulse' : ''}`}
        style={{ backgroundColor: `rgba(${glowColor}, 0.15)` }}
      ></div>

      {/* Ring 1: Solid Outer Ring */}
      <div 
        className="absolute inset-0 border-[1.5px] rounded-full transition-all duration-500"
        style={{ 
            borderColor: primaryColor,
            boxShadow: `0 0 10px ${primaryColor}`
        }}
      ></div>

      {/* Ring 2: Dotted Segmented Middle Ring */}
      <div 
        className="absolute inset-[8px] border-[1.5px] border-dashed rounded-full opacity-80 animate-spin-slow transition-all duration-500"
        style={{ 
            borderColor: secondaryColor,
            animationDuration: '20s' 
        }}
      ></div>

      {/* Ring 3: Thin Rotating Inner Ring */}
      <div 
        className="absolute inset-[20px] border-[1px] rounded-full border-t-transparent border-l-transparent opacity-100 animate-spin-reverse transition-all duration-500"
        style={{ 
            borderColor: '#34eaff', // Keep inner detail slightly different or sync? Let's sync partially for cohesion
            borderTopColor: 'transparent',
            borderLeftColor: 'transparent',
            borderRightColor: primaryColor,
            borderBottomColor: primaryColor,
            animationDuration: '5s' 
        }}
      ></div>

      {/* Center Text */}
      <div className="z-10 flex flex-col items-center justify-center">
        <h1 
            className="font-hud text-2xl tracking-[0.2em] drop-shadow-md transition-all duration-500"
            style={{ 
                color: primaryColor,
                textShadow: `0 0 8px ${primaryColor}`
            }}
        >
            NEXA
        </h1>
        {status !== 'idle' && (
           <div 
             className="mt-1 text-[7px] tracking-widest font-mono uppercase animate-pulse transition-colors duration-500"
             style={{ color: secondaryColor }}
           >
             {status}
           </div>
        )}
      </div>

      {/* Orbiting Dots */}
      
      {/* Dot 1 - Fast Clockwise */}
      <div className="absolute inset-[-5px] animate-spin-slow" style={{ animationDuration: '8s' }}>
        <div 
            className="absolute top-1/2 -right-[2.5px] w-1 h-1 rounded-full shadow-sm transition-colors duration-500"
            style={{ backgroundColor: primaryColor, boxShadow: `0 0 5px ${primaryColor}` }}
        ></div>
      </div>

      {/* Dot 2 - Medium Reverse */}
      <div className="absolute inset-[6px] animate-spin-reverse" style={{ animationDuration: '12s' }}>
         <div 
            className="absolute top-[-2px] left-1/2 w-0.5 h-0.5 rounded-full shadow-sm transition-colors duration-500"
            style={{ backgroundColor: secondaryColor, boxShadow: `0 0 4px ${secondaryColor}` }}
         ></div>
      </div>

      {/* Dot 3 - Slow Clockwise */}
      <div className="absolute inset-[3px] animate-spin-slow" style={{ animationDuration: '15s' }}>
         <div className="absolute bottom-1/2 -left-[1.5px] w-0.5 h-0.5 bg-white rounded-full shadow-[0_0_4px_white]"></div>
      </div>

      {/* Waveform Visualization (Simulated when speaking) */}
      {isSpeaking && (
        <div className="absolute inset-0 flex items-center justify-center">
           <div className="absolute w-full h-full border rounded-full animate-ping opacity-30" style={{ borderColor: secondaryColor }}></div>
           <div className="absolute w-[80%] h-[80%] border rounded-full animate-ping opacity-20" style={{ borderColor: secondaryColor, animationDelay: '0.3s' }}></div>
        </div>
      )}
    </div>
  );
};

export default HUD;
