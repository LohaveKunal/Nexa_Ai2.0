
import React from 'react';

const ParticleBackground: React.FC = () => {
  return (
    <div 
      className="fixed inset-0 z-0 pointer-events-none"
      style={{
        backgroundColor: '#000000',
        backgroundImage: `
          linear-gradient(to right, rgba(41, 223, 255, 0.03) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(41, 223, 255, 0.03) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        backgroundPosition: 'center'
      }}
    >
      {/* Optional Vignette for depth */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,black_90%)]"></div>
    </div>
  );
};

export default ParticleBackground;
